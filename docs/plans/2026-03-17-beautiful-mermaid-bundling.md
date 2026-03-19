# Beautiful Mermaid Bundling Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make the plugin use bundled `beautiful-mermaid` rendering by default instead of silently falling back to Obsidian's default Mermaid renderer.

**Architecture:** Import `renderMermaidSVG` from `beautiful-mermaid` directly in the renderer module and use it as the primary render path. Keep the existing Obsidian Mermaid fallback as a defensive fallback only, and add a regression test that validates the primary path exists.

**Tech Stack:** TypeScript, esbuild, Obsidian plugin API, Node test runner, beautiful-mermaid

---

### Task 1: Add a regression test for the primary renderer path

**Files:**
- Create: `tests/renderer-bundle.test.mjs`
- Modify: `package.json`

**Step 1: Write the failing test**

Create a test that reads `src/renderer.ts` and asserts:
- the file imports from `beautiful-mermaid`
- the file no longer checks `window.beautifulMermaid`

**Step 2: Run test to verify it fails**

Run: `node --test tests/renderer-bundle.test.mjs`
Expected: FAIL because the current renderer still depends on `window.beautifulMermaid`.

**Step 3: Add a test script**

Add `"test": "node --test tests/*.test.mjs"` to `package.json`.

**Step 4: Re-run the test**

Run: `node --test tests/renderer-bundle.test.mjs`
Expected: still FAIL, but now through the package script infrastructure.

### Task 2: Replace global-library lookup with bundled rendering

**Files:**
- Modify: `src/renderer.ts`
- Modify: `src/main.ts`
- Modify: `package.json`

**Step 1: Add the dependency**

Add `beautiful-mermaid` to `dependencies` in `package.json`.

**Step 2: Implement minimal renderer change**

- Import `renderMermaidSVG` from `beautiful-mermaid`.
- Render synchronously through the bundled library first.
- Remove unused CDN loader logic.
- Keep Obsidian Mermaid fallback for failures.

**Step 3: Run the targeted test**

Run: `node --test tests/renderer-bundle.test.mjs`
Expected: PASS.

### Task 3: Verify build and type safety

**Files:**
- Modify if needed: `main.js`

**Step 1: Install dependencies**

Run: `bun install`

**Step 2: Type check**

Run: `bun run type-check`
Expected: PASS.

**Step 3: Build**

Run: `bun run build`
Expected: PASS and regenerate `main.js`.

**Step 4: Commit**

```bash
git add package.json bun.lock src/main.ts src/renderer.ts tests/renderer-bundle.test.mjs docs/plans/2026-03-17-beautiful-mermaid-bundling-design.md docs/plans/2026-03-17-beautiful-mermaid-bundling.md main.js
git commit -m "fix: bundle beautiful-mermaid renderer"
```
