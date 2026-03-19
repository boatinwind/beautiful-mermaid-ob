import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('./src/renderer.ts', import.meta.url), 'utf8');

assert.match(source, /import\s*\{\s*renderMermaidSVG\s*,\s*THEMES\s*\}\s*from ['"]beautiful-mermaid['"]/);
assert.doesNotMatch(source, /getGlobalProperty\(/);
assert.doesNotMatch(source, /hasFunctionProperty\(/);
assert.doesNotMatch(source, /applyThemeToSvg\(/);
assert.doesNotMatch(source, /\bmermaidCandidate\b/);
assert.doesNotMatch(source, /beautiful-mermaid-fallback/);
assert.doesNotMatch(source, /loadBeautifulMermaid/);
assert.doesNotMatch(source, /const THEMES:\s*Record<string,\s*BeautifulMermaidTheme>/);
assert.match(source, /beautiful-mermaid-container/);
assert.match(source, /dataset\.beautifulMermaidRenderer = ['"]beautiful-mermaid['"]/);
assert.doesNotMatch(source, /appendDiagnosticBadge/);

const mainJs = readFileSync(new URL('./main.js', import.meta.url), 'utf8');
assert.match(mainJs, /renderMermaidSVG/);
assert.doesNotMatch(mainJs, /pathToFileURL/);
assert.doesNotMatch(mainJs, /loadBeautifulMermaidModule/);
assert.doesNotMatch(mainJs, /node_modules",\s*"beautiful-mermaid",\s*"dist",\s*"index\.js"/);
assert.match(mainJs, /registerMarkdownCodeBlockProcessor\(\s*"beautiful-mermaid"/);
assert.doesNotMatch(mainJs, /registerMarkdownCodeBlockProcessor\(\s*"mermaid"/);

const stylesCss = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');
assert.match(stylesCss, /\.beautiful-mermaid-svg\s*\{/);
assert.match(stylesCss, /\.beautiful-mermaid-container/);
assert.doesNotMatch(stylesCss, /content:\s*["']Beautiful Mermaid["'];/);
assert.match(stylesCss, /filter:\s*none\s*!important;/);
assert.match(stylesCss, /mix-blend-mode:\s*normal\s*!important;/);
assert.match(stylesCss, /isolation:\s*isolate;/);
assert.match(stylesCss, /color-scheme:\s*light\s+dark;/);
assert.doesNotMatch(stylesCss, /\.beautiful-mermaid-svg text\s*\{/);
assert.doesNotMatch(stylesCss, /\.beautiful-mermaid-svg path\s*,/);
assert.doesNotMatch(stylesCss, /\.beautiful-mermaid-svg \.node rect\s*\{/);
