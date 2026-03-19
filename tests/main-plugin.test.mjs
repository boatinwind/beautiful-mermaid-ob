import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('main plugin protects beautiful-mermaid render from later DOM mutations', () => {
  const source = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');

  assert.match(source, /registerMarkdownCodeBlockProcessor\(\s*'beautiful-mermaid'/);
  assert.doesNotMatch(source, /registerMarkdownCodeBlockProcessor\(\s*'mermaid'/);
  assert.doesNotMatch(source, /MutationObserver/);
  assert.doesNotMatch(source, /useDefaultMermaid/);
  assert.match(source, /refreshOpenPreviews\(\)/);
  assert.match(source, /querySelectorAll<HTMLElement>\('\[data-beautiful-mermaid-source\]'\)/);
  assert.match(source, /renderBeautifulMermaid\(/);
});

test('main plugin persists an optional CSS background color setting', () => {
  const source = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');

  assert.match(source, /interface BeautifulMermaidSettings[\s\S]*backgroundColor:\s*string;/);
  assert.match(source, /interface BeautifulMermaidSettings[\s\S]*diagramWidth:\s*string;/);
  assert.match(source, /const DEFAULT_SETTINGS:\s*BeautifulMermaidSettings\s*=\s*\{[\s\S]*backgroundColor:\s*''/);
  assert.match(source, /const DEFAULT_SETTINGS:\s*BeautifulMermaidSettings\s*=\s*\{[\s\S]*diagramWidth:\s*'80%'/);
  assert.match(source, /const DIAGRAM_WIDTH_OPTIONS = \['40%', '60%', '80%', '100%', '120%', '160%', '200%'\] as const;/);
  assert.match(source, /function normalizeSettings\(settings: Partial<BeautifulMermaidSettings> \| null \| undefined\): BeautifulMermaidSettings/);
  assert.match(source, /if \(!DIAGRAM_WIDTH_OPTIONS\.includes\(merged\.diagramWidth as/);
  assert.match(source, /merged\.diagramWidth = DEFAULT_SETTINGS\.diagramWidth;/);
  assert.match(source, /this\.settings = normalizeSettings\(loaded\);/);
  assert.match(source, /\.setName\('Background color'\)/);
  assert.match(source, /\.setDesc\('Optional CSS color value to override the Mermaid diagram background\.'\)/);
  assert.match(source, /\.setName\('Diagram width'\)/);
  assert.match(source, /\.setDesc\('Select the rendered diagram container width\.'\)/);
  assert.match(source, /dropdown\.addOption\(width,\s*width\)/);
  assert.match(source, /this\.plugin\.settings\.diagramWidth = value;/);
  assert.match(source, /\.onChange\(async \(value: string\) => \{[\s\S]*saveSettings\(\);[\s\S]*\}\)/);
  assert.doesNotMatch(source, /\.setName\('Save settings'\)/);
  assert.doesNotMatch(source, /draftSettings/);
});

test('main plugin builds theme dropdown options from upstream beautiful-mermaid themes', () => {
  const source = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');

  assert.match(source, /import\s*\{\s*THEMES\s*\}\s*from\s*'beautiful-mermaid';/);
  assert.match(source, /Object\.keys\(THEMES\)/);
  assert.match(source, /dropdown\.addOption\(DEFAULT_THEME_OPTION,\s*formatThemeLabel\(DEFAULT_THEME_OPTION\)\)/);
  assert.match(source, /dropdown\.addOption\(themeName,\s*formatThemeLabel\(themeName\)\)/);
  assert.match(source, /function formatThemeLabel\(themeName: string\): string/);
  assert.match(source, /'tokyo-night-storm': 'Tokyo Storm'/);
  assert.match(source, /'catppuccin-mocha': 'Catppuccin'/);
  assert.match(source, /'github-light': 'GitHub'/);
  assert.match(source, /'solarized-dark': 'Solar Dark'/);
  assert.doesNotMatch(source, /\.addOption\('tokyo-night', 'Tokyo night'\)/);
});
