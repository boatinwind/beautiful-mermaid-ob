const SAFE_ASCII_ID = /^[A-Za-z0-9_-]+$/;
const IDENTIFIER_PATTERN = '[\\p{L}\\p{N}_-]+';
const IDENTIFIER_FLAGS = 'u';

const SHAPED_NODE_PATTERNS = [
    new RegExp(`^(${IDENTIFIER_PATTERN})(\\(\\(\\(.+?\\)\\)\\))`, IDENTIFIER_FLAGS),
    new RegExp(`^(${IDENTIFIER_PATTERN})(\\(\\[.+?\\]\\))`, IDENTIFIER_FLAGS),
    new RegExp(`^(${IDENTIFIER_PATTERN})(\\(\\(.+?\\)\\))`, IDENTIFIER_FLAGS),
    new RegExp(`^(${IDENTIFIER_PATTERN})(\\[\\[.+?\\]\\])`, IDENTIFIER_FLAGS),
    new RegExp(`^(${IDENTIFIER_PATTERN})(\\[\\(.+?\\)\\])`, IDENTIFIER_FLAGS),
    new RegExp(`^(${IDENTIFIER_PATTERN})(\\[\\/.+?\\\\\\])`, IDENTIFIER_FLAGS),
    new RegExp(`^(${IDENTIFIER_PATTERN})(\\[\\\\.+?\\/\\])`, IDENTIFIER_FLAGS),
    new RegExp(`^(${IDENTIFIER_PATTERN})(>.+?\\])`, IDENTIFIER_FLAGS),
    new RegExp(`^(${IDENTIFIER_PATTERN})(\\{\\{.+?\\}\\})`, IDENTIFIER_FLAGS),
    new RegExp(`^(${IDENTIFIER_PATTERN})(\\[.+?\\])`, IDENTIFIER_FLAGS),
    new RegExp(`^(${IDENTIFIER_PATTERN})(\\(.+?\\))`, IDENTIFIER_FLAGS),
    new RegExp(`^(${IDENTIFIER_PATTERN})(\\{.+?\\})`, IDENTIFIER_FLAGS),
];

const BARE_NODE_PATTERN = new RegExp(`^(${IDENTIFIER_PATTERN})`, IDENTIFIER_FLAGS);
const ARROW_PATTERN = /^(<)?(-->|-.->|==>|---|-\.-|===)(?:\|([^|]*)\|)?/;
const TEXT_ARROW_PATTERN = /^(<)?(--|-\.|==)\s+(.+?)\s+(-->|---|\.\->|-\.\-|==>|===)/;

function shouldAliasIdentifier(id: string): boolean {
    return !SAFE_ASCII_ID.test(id);
}

function createAliaser(prefix: string): (id: string) => string {
    const aliases = new Map<string, string>();
    let counter = 0;

    return (id: string): string => {
        if (!shouldAliasIdentifier(id)) {
            return id;
        }

        const existing = aliases.get(id);
        if (existing) {
            return existing;
        }

        counter += 1;
        const alias = `${prefix}_${counter}`;
        aliases.set(id, alias);
        return alias;
    };
}

interface ConsumedGroup {
    text: string;
    remaining: string;
}

function consumeNode(text: string, aliasNodeId: (id: string) => string): ConsumedGroup | null {
    for (const pattern of SHAPED_NODE_PATTERNS) {
        const match = text.match(pattern);
        if (match) {
            return {
                text: `${aliasNodeId(match[1])}${match[2]}`,
                remaining: text.slice(match[0].length),
            };
        }
    }

    const bareMatch = text.match(BARE_NODE_PATTERN);
    if (!bareMatch) {
        return null;
    }

    return {
        text: aliasNodeId(bareMatch[1]),
        remaining: text.slice(bareMatch[0].length),
    };
}

function consumeNodeGroup(text: string, aliasNodeId: (id: string) => string): ConsumedGroup | null {
    let remaining = text;
    let rewritten = '';

    const first = consumeNode(remaining.trimStart(), aliasNodeId);
    if (!first) {
        return null;
    }

    rewritten += remaining.slice(0, remaining.length - remaining.trimStart().length);
    rewritten += first.text;
    remaining = first.remaining;

    while (true) {
        const leading = remaining.match(/^\s*&\s*/);
        if (!leading) {
            break;
        }

        rewritten += leading[0];
        remaining = remaining.slice(leading[0].length);

        const next = consumeNode(remaining.trimStart(), aliasNodeId);
        if (!next) {
            rewritten += remaining;
            return { text: rewritten, remaining: '' };
        }

        rewritten += remaining.slice(0, remaining.length - remaining.trimStart().length);
        rewritten += next.text;
        remaining = next.remaining;
    }

    return { text: rewritten, remaining };
}

function rewriteFlowLine(line: string, aliasNodeId: (id: string) => string): string {
    const leadingWhitespace = line.match(/^\s*/)?.[0] ?? '';
    let remaining = line.slice(leadingWhitespace.length);
    const firstGroup = consumeNodeGroup(remaining, aliasNodeId);

    if (!firstGroup) {
        return line;
    }

    let rewritten = leadingWhitespace + firstGroup.text;
    remaining = firstGroup.remaining;

    while (remaining.length > 0) {
        const whitespace = remaining.match(/^\s*/)?.[0] ?? '';
        rewritten += whitespace;
        remaining = remaining.slice(whitespace.length);

        const arrowMatch = remaining.match(ARROW_PATTERN);
        if (arrowMatch) {
            rewritten += arrowMatch[0];
            remaining = remaining.slice(arrowMatch[0].length);
        } else {
            const textArrowMatch = remaining.match(TEXT_ARROW_PATTERN);
            if (!textArrowMatch) {
                rewritten += remaining;
                break;
            }

            rewritten += textArrowMatch[0];
            remaining = remaining.slice(textArrowMatch[0].length);
        }

        const betweenWhitespace = remaining.match(/^\s*/)?.[0] ?? '';
        rewritten += betweenWhitespace;
        remaining = remaining.slice(betweenWhitespace.length);

        const nextGroup = consumeNodeGroup(remaining, aliasNodeId);
        if (!nextGroup) {
            rewritten += remaining;
            break;
        }

        rewritten += nextGroup.text;
        remaining = nextGroup.remaining;
    }

    return rewritten;
}

function rewriteNodeList(listText: string, aliasNodeId: (id: string) => string): string {
    return listText
        .split(',')
        .map((id) => id.trim())
        .filter((id) => id.length > 0)
        .map((id) => aliasNodeId(id))
        .join(',');
}

export function normalizeBeautifulMermaidSource(source: string): string {
    const aliasNodeId = createAliaser('n');
    const aliasSubgraphId = createAliaser('sg');

    return source
        .split('\n')
        .map((line) => {
            const subgraphMatch = line.match(/^(\s*subgraph)\s+(.+)$/u);
            if (subgraphMatch) {
                const rest = subgraphMatch[2].trim();
                const bracketMatch = rest.match(new RegExp(`^(${IDENTIFIER_PATTERN})\\s*\\[(.+)\\]$`, IDENTIFIER_FLAGS));
                if (bracketMatch) {
                    const subgraphId = aliasSubgraphId(bracketMatch[1]);
                    return `${subgraphMatch[1]} ${subgraphId}[${bracketMatch[2]}]`;
                }

                if (shouldAliasIdentifier(rest)) {
                    const subgraphId = aliasSubgraphId(rest);
                    return `${subgraphMatch[1]} ${subgraphId}["${rest}"]`;
                }

                return line;
            }

            const styleMatch = line.match(/^(\s*style)\s+(.+?)\s+(.+)$/u);
            if (styleMatch) {
                return `${styleMatch[1]} ${rewriteNodeList(styleMatch[2], aliasNodeId)} ${styleMatch[3]}`;
            }

            const classMatch = line.match(/^(\s*class)\s+(.+?)\s+([A-Za-z0-9_-]+)\s*$/u);
            if (classMatch) {
                return `${classMatch[1]} ${rewriteNodeList(classMatch[2], aliasNodeId)} ${classMatch[3]}`;
            }

            return rewriteFlowLine(line, aliasNodeId);
        })
        .join('\n');
}
