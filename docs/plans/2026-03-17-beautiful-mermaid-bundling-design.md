# Beautiful Mermaid Bundling Design

## Goal

Make the Obsidian plugin render Mermaid diagrams through the real `beautiful-mermaid` library by default, without relying on a runtime CDN script.

## Current Problem

The plugin registers a Mermaid code block processor, but it never loads `beautiful-mermaid` into the runtime. As a result, rendering falls back to Obsidian's global `mermaid` object and only applies minimal post-processing, which looks close to the default style.

## Chosen Approach

Bundle `beautiful-mermaid` as a normal dependency and call it directly from `src/renderer.ts`. Keep the existing fallback to Obsidian's Mermaid renderer only as a recovery path when bundled rendering throws.

## Why This Approach

- It removes the broken dependency on `window.beautifulMermaid`.
- It works offline and avoids CDN timing or CSP issues.
- It aligns with the plugin's stated purpose: wrapping `beautiful-mermaid`, not simulating it with light CSS tweaks.

## Scope

- Add `beautiful-mermaid` as a dependency.
- Replace runtime global lookup with a direct import and render call.
- Keep fallback behavior for unsupported diagrams or unexpected runtime failures.
- Add a regression test that proves the renderer uses the bundled library path.

## Validation

- A new automated test should fail before the fix and pass after it.
- `bun run build` should still generate `main.js`.
- `bun run type-check` should pass.
