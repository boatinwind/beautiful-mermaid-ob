# Beautiful Mermaid for Obsidian

Beautiful Mermaid rendering plugin for Obsidian using [lukilabs/beautiful-mermaid](https://github.com/lukilabs/beautiful-mermaid).

## Features

- 15+ built-in themes including Tokyo Night, Catppuccin, Nord, Dracula, and more
- Enhanced Mermaid rendering with the `beautiful-mermaid` library
- Stable custom code block integration that avoids conflicts with Obsidian's built-in Mermaid renderer
- Theme switching from the plugin settings

## Installation

### From Community Plugins / BRAT

1. Install the plugin into your vault.
2. Enable `Beautiful Mermaid` in Obsidian community plugins.

### From Source

```bash
git clone https://github.com/chinaphp/beautiful-mermaid-obsidian.git
cd beautiful-mermaid-obsidian
bun install
bun run build
```

Copy [manifest.json](/D:/sync_documents/yunpan/Obsidian%20Vault/.obsidian/plugins/beautiful-mermaid/manifest.json), [main.js](/D:/sync_documents/yunpan/Obsidian%20Vault/.obsidian/plugins/beautiful-mermaid/main.js), and [styles.css](/D:/sync_documents/yunpan/Obsidian%20Vault/.obsidian/plugins/beautiful-mermaid/styles.css) into your vault's plugin directory and enable the plugin.

## Usage

Use the custom `beautiful-mermaid` fenced code block:

````markdown
```beautiful-mermaid
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Action]
    B -->|No| D[End]
```
````

The plugin does not override Obsidian's built-in `mermaid` code block renderer.

## Themes

- Tokyo Night
- Tokyo Night Storm
- Catppuccin Mocha
- Catppuccin Latte
- Nord
- Nord Light
- Dracula
- GitHub Dark
- GitHub Light
- Solarized Dark
- Solarized Light
- One Dark
- Zinc Dark
- Zinc Light

## Development

```bash
bun install
bun run dev
bun run build
bun run type-check
```

## License

MIT
