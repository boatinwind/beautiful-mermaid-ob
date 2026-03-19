# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

An Obsidian plugin that renders Mermaid diagrams with enhanced aesthetics using 15+ built-in themes (Tokyo Night, Catppuccin, Nord, Dracula, etc.). It wraps the [lukilabs/beautiful-mermaid](https://github.com/lukilabs/beautiful-mermaid) library.

## Commands

```bash
bun install          # Install dependencies
bun run dev          # Development build with watch mode
bun run build        # Production build (outputs main.js)
bun run lint         # Run ESLint
bun run type-check   # TypeScript type checking
```

## Architecture

Two main source files:

- **`src/main.ts`** - Plugin entry point. Registers a markdown code block processor for `mermaid` blocks and provides settings UI for theme selection.
- **`src/renderer.ts`** - Rendering logic. Contains theme definitions (`THEMES` object), attempts to use `beautiful-mermaid` from CDN, falls back to standard mermaid.js if unavailable.

## Release Process

Obsidian requires the release tag to match `manifest.json` version exactly (no `v` prefix):

```bash
bun pm version patch --no-git-tag-version  # or minor/major
node version-bump.mjs                       # sync manifest.json and versions.json
git add package.json manifest.json versions.json
git commit -m "Release X.Y.Z"
git tag X.Y.Z                               # tag without "v" prefix
git push origin main --follow-tags          # triggers GitHub Actions
```

## Key Notes

- The plugin externalizes `obsidian` and `@codemirror/*` modules (see `esbuild.config.mjs`)
- Settings include `useDefaultMermaid` toggle to fall back to Obsidian's built-in renderer
- Built output is `main.js` (single bundled file for Obsidian plugin distribution)
