import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('renderer uses bundled beautiful-mermaid without mermaid fallback restyling', () => {
  const source = readFileSync(new URL('../src/renderer.ts', import.meta.url), 'utf8');

  assert.match(source, /from ['"]beautiful-mermaid['"]/);
  assert.match(source, /DEFAULTS/);
  assert.match(source, /themeName === DEFAULT_THEME_OPTION/);
  assert.doesNotMatch(source, /getGlobalProperty\(/);
  assert.doesNotMatch(source, /hasFunctionProperty\(/);
  assert.doesNotMatch(source, /applyThemeToSvg\(/);
  assert.doesNotMatch(source, /\bmermaidCandidate\b/);
  assert.doesNotMatch(source, /beautiful-mermaid-fallback/);
});

test('renderer lets settings override the theme background color', () => {
  const source = readFileSync(new URL('../src/renderer.ts', import.meta.url), 'utf8');

  assert.match(source, /backgroundColor:\s*string\s*=\s*''/);
  assert.match(source, /const background = backgroundColor\.trim\(\) \|\| theme\.bg;/);
  assert.match(source, /renderMermaidSVG\(source\.trim\(\),\s*\{[\s\S]*\.\.\.theme,[\s\S]*bg:\s*background,/);
  assert.match(source, /wrapper\.style\.setProperty\("--bg",\s*background\)/);
});

test('styles do not override upstream beautiful-mermaid svg paints', () => {
  const source = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

  assert.doesNotMatch(source, /\.beautiful-mermaid-svg text\s*\{/);
  assert.doesNotMatch(source, /\.beautiful-mermaid-svg path\s*,/);
  assert.doesNotMatch(source, /\.beautiful-mermaid-svg \.node rect\s*\{/);
});

test('styles keep diagrams centered within an 80 percent note width while preserving aspect ratio', () => {
  const source = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

  assert.match(source, /\.beautiful-mermaid-container\s*\{[\s\S]*width:\s*80%;/);
  assert.match(source, /\.beautiful-mermaid-container\s*\{[\s\S]*margin:\s*0\.75rem\s+auto;/);
  assert.match(source, /\.beautiful-mermaid-svg\s*\{[\s\S]*max-width:\s*100%;/);
  assert.match(source, /\.beautiful-mermaid-svg\s*\{[\s\S]*height:\s*auto;/);
});
