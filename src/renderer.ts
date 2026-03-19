import { renderMermaidSVG, THEMES, DEFAULTS } from 'beautiful-mermaid';
import { normalizeBeautifulMermaidSource } from './source-normalizer';

// Beautiful Mermaid renderer for Obsidian
// This module provides a wrapper around beautiful-mermaid library

interface BeautifulMermaidTheme {
    bg: string;
    fg: string;
    line?: string;
    accent?: string;
    muted?: string;
    surface?: string;
    border?: string;
}

const DEFAULT_THEME_OPTION = 'default';
const OBSIDIAN_FONT_STACK = "var(--font-text), var(--font-interface), -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

function clearElement(element: HTMLElement): void {
    while (element.firstChild) {
        element.removeChild(element.firstChild);
    }
}

function markContainer(container: HTMLElement, themeName: string): void {
    container.classList.add('beautiful-mermaid-container');
    container.dataset.beautifulMermaidRenderer = 'beautiful-mermaid';
    container.dataset.beautifulMermaidTheme = themeName;
}

// Helper function to mix colors (simplified)
function mixColor(bg: string, fg: string, ratio: number): string {
    // Very simplified color mixing - in production use proper color manipulation
    return ratio > 0.5 ? fg : bg;
}

function sanitizeSvgFonts(svg: string): string {
    return svg
        .replace(/@import url\([^)]+\);\s*/g, '')
        .replace(/text\s*\{\s*font-family:\s*[^;]+;\s*\}/, `text { font-family: ${OBSIDIAN_FONT_STACK}; }`)
        .replace(/\.mono\s*\{\s*font-family:\s*[^;]+;\s*\}/, `.mono { font-family: var(--font-monospace), 'SF Mono', 'Fira Code', ui-monospace, monospace; }`);
}

/**
 * Render a beautiful Mermaid diagram
 * @param source - The Mermaid source code
 * @param container - The container element to render into
 * @param themeName - The theme name to use
 */
export async function renderBeautifulMermaid(
    source: string,
    container: HTMLElement,
    themeName: string = 'tokyo-night',
    backgroundColor: string = '',
    diagramWidth: string = '80%'
): Promise<void> {
    // Get the theme
    const theme = (
        themeName === DEFAULT_THEME_OPTION
            ? DEFAULTS
            : THEMES[themeName as keyof typeof THEMES] || THEMES['tokyo-night']
    ) as BeautifulMermaidTheme;
    const background = backgroundColor.trim() || theme.bg;

    // Clear container
    clearElement(container);
    markContainer(container, themeName);
    container.dataset.beautifulMermaidSource = source;
    container.style.setProperty('--beautiful-mermaid-width', diagramWidth.trim() || '80%');

    try {
        const svg = sanitizeSvgFonts(renderMermaidSVG(normalizeBeautifulMermaidSource(source).trim(), {
            ...theme,
            bg: background,
            font: 'var(--font-interface)',
            padding: 0,
        }));

        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(svg, 'image/svg+xml');
        const svgElement = svgDoc.querySelector("svg");
        if (!svgElement) throw new Error("Failed to parse SVG from beautiful-mermaid");

        container.appendChild(svgElement);
        svgElement.classList.add("beautiful-mermaid-svg");
        svgElement.dataset.beautifulMermaidRenderer = 'beautiful-mermaid';
        return;
    } catch (error) {
        console.error('Beautiful Mermaid rendering failed:', error);
    }

    // If beautiful-mermaid cannot render the source, show a plugin-specific error state.
    const wrapper = document.createElement("div");
    wrapper.classList.add("beautiful-mermaid-missing");
    wrapper.style.setProperty("--bg", background);
    wrapper.style.setProperty("--fg", theme.fg);
    wrapper.style.setProperty("--border", theme.border || mixColor(background, theme.fg, 0.2));

    const p1 = document.createElement("p");
    p1.textContent = "Beautiful Mermaid failed to render this diagram.";

    const p2 = document.createElement("p");
    p2.textContent = "Check the diagram syntax or open the developer console for the upstream renderer error.";

    wrapper.appendChild(p1);
    wrapper.appendChild(p2);
    container.appendChild(wrapper);
}
