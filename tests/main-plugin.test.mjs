import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('main plugin protects beautiful-mermaid render from later DOM mutations', () => {
  const source = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');

  assert.match(source, /registerMarkdownCodeBlockProcessor\(\s*'beautiful-mermaid'/);
  assert.doesNotMatch(source, /registerMarkdownCodeBlockProcessor\(\s*'mermaid'/);
  assert.doesNotMatch(source, /MutationObserver/);
  assert.doesNotMatch(source, /useDefaultMermaid/);
});

test('main plugin persists an optional CSS background color setting', () => {
  const source = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');

  assert.match(source, /interface BeautifulMermaidSettings[\s\S]*backgroundColor:\s*string;/);
  assert.match(source, /const DEFAULT_SETTINGS:\s*BeautifulMermaidSettings\s*=\s*\{[\s\S]*backgroundColor:\s*''/);
  assert.match(source, /\.setName\('Background color'\)/);
  assert.match(source, /\.setDesc\('Optional CSS color value to override the Mermaid diagram background\.'\)/);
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
