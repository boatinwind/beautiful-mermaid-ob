import { Plugin, PluginSettingTab, Setting, MarkdownPostProcessorContext, App, MarkdownView } from 'obsidian';
import { THEMES } from 'beautiful-mermaid';
import { renderBeautifulMermaid } from './renderer';

interface BeautifulMermaidSettings {
    theme: string;
    backgroundColor: string;
    diagramWidth: string;
}

const DEFAULT_THEME_OPTION = 'default';
const DIAGRAM_WIDTH_OPTIONS = ['40%', '60%', '80%', '100%', '120%', '160%', '200%'] as const;
const THEME_LABELS: Record<string, string> = {
    [DEFAULT_THEME_OPTION]: 'Default',
    'zinc-light': 'zinc-light',
    'zinc-dark': 'Zinc Dark',
    'tokyo-night': 'Tokyo Night',
    'tokyo-night-storm': 'Tokyo Storm',
    'tokyo-night-light': 'Tokyo Light',
    'catppuccin-mocha': 'Catppuccin',
    'catppuccin-latte': 'Latte',
    'nord': 'Nord',
    'nord-light': 'Nord Light',
    'dracula': 'Dracula',
    'github-light': 'GitHub',
    'github-dark': 'GitHub Dark',
    'solarized-light': 'Solarized',
    'solarized-dark': 'Solar Dark',
    'one-dark': 'One Dark',
};

const DEFAULT_SETTINGS: BeautifulMermaidSettings = {
    theme: 'tokyo-night',
    backgroundColor: '',
    diagramWidth: '80%',
};

function formatThemeLabel(themeName: string): string {
    const explicitLabel = THEME_LABELS[themeName];
    if (explicitLabel) {
        return explicitLabel;
    }

    return themeName
        .split('-')
        .map((segment) => {
            if (segment.length === 0) {
                return segment;
            }

            return segment[0].toUpperCase() + segment.slice(1);
        })
        .join(' ');
}

function getThemeNames(): string[] {
    return Object.keys(THEMES).sort((left, right) => left.localeCompare(right));
}

function normalizeSettings(settings: Partial<BeautifulMermaidSettings> | null | undefined): BeautifulMermaidSettings {
    const merged = { ...DEFAULT_SETTINGS, ...(settings ?? {}) };

    if (!DIAGRAM_WIDTH_OPTIONS.includes(merged.diagramWidth as (typeof DIAGRAM_WIDTH_OPTIONS)[number])) {
        merged.diagramWidth = DEFAULT_SETTINGS.diagramWidth;
    }

    return merged;
}

export default class BeautifulMermaidPlugin extends Plugin {
    settings: BeautifulMermaidSettings;

    async onload() {
        await this.loadSettings();

        // Register markdown post processor
        this.registerMarkdownCodeBlockProcessor(
            'beautiful-mermaid',
            async (source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
                try {
                    await renderBeautifulMermaid(
                        source,
                        el,
                        this.settings.theme,
                        this.settings.backgroundColor,
                        this.settings.diagramWidth
                    );
                } catch (error) {
                    console.error('Beautiful Mermaid error:', error);
                    const errorDiv = document.createElement("div");
                    errorDiv.classList.add("error");
                    errorDiv.textContent = `Failed to render Mermaid diagram: ${String(error)}`;
                    el.appendChild(errorDiv);
                }
            }
        );

        // Add settings tab
        this.addSettingTab(new BeautifulMermaidSettingTab(this.app, this));
    }

    async loadSettings() {
        const loaded = (await this.loadData()) as Partial<BeautifulMermaidSettings> | null;
        this.settings = normalizeSettings(loaded);
    }

    async saveSettings() {
        await this.saveData(this.settings);
        await this.refreshOpenPreviews();
    }

    async refreshOpenPreviews() {
        for (const leaf of this.app.workspace.getLeavesOfType('markdown')) {
            const view = leaf.view;
            if (view instanceof MarkdownView) {
                const renderedBlocks = view.containerEl.querySelectorAll<HTMLElement>('[data-beautiful-mermaid-source]');
                if (renderedBlocks.length > 0) {
                    await Promise.all(Array.from(renderedBlocks, (block) =>
                        renderBeautifulMermaid(
                            block.dataset.beautifulMermaidSource ?? '',
                            block,
                            this.settings.theme,
                            this.settings.backgroundColor,
                            this.settings.diagramWidth
                        )
                    ));
                } else {
                    view.previewMode.rerender(true);
                }
            }
        }
    }
}

class BeautifulMermaidSettingTab extends PluginSettingTab {
    plugin: BeautifulMermaidPlugin;

    constructor(app: App, plugin: BeautifulMermaidPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;
        containerEl.empty();

        new Setting(containerEl)
            .setName('Theme')
            .setDesc('Select a theme for beautiful Mermaid code blocks.')
            .addDropdown((dropdown: import('obsidian').DropdownComponent) => {
                dropdown.addOption(DEFAULT_THEME_OPTION, formatThemeLabel(DEFAULT_THEME_OPTION));

                for (const themeName of getThemeNames()) {
                    dropdown.addOption(themeName, formatThemeLabel(themeName));
                }

                dropdown
                    .setValue(this.plugin.settings.theme)
                    .onChange(async (value: string) => {
                        this.plugin.settings.theme = value;
                        await this.plugin.saveSettings();
                    });

                return dropdown;
            });

        new Setting(containerEl)
            .setName('Background color')
            .setDesc('Optional CSS color value to override the Mermaid diagram background.')
            .addText((text) => text
                .setPlaceholder('e.g. #ffffff, rgb(255, 255, 255), transparent')
                .setValue(this.plugin.settings.backgroundColor)
                .onChange(async (value: string) => {
                    this.plugin.settings.backgroundColor = value.trim();
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Diagram width')
            .setDesc('Select the rendered diagram container width.')
            .addDropdown((dropdown: import('obsidian').DropdownComponent) => {
                for (const width of DIAGRAM_WIDTH_OPTIONS) {
                    dropdown.addOption(width, width);
                }

                dropdown
                    .setValue(this.plugin.settings.diagramWidth)
                    .onChange(async (value: string) => {
                        this.plugin.settings.diagramWidth = value;
                        await this.plugin.saveSettings();
                    });

                return dropdown;
            });

        new Setting(containerEl)
            .setName('About')
            .setDesc('Render ```beautiful-mermaid``` code blocks with enhanced aesthetics and more than 15 built-in themes.')
            .setHeading();

        new Setting(containerEl)
            .setName('Usage')
            .setDesc('Use fenced code blocks with the language set to beautiful-mermaid.')
            .setClass('mod-warning');
    }
}
