import assert from 'node:assert/strict';

import { renderMermaidSVG } from '../node_modules/beautiful-mermaid/dist/index.js';
import { normalizeBeautifulMermaidSource } from '../src/source-normalizer.ts';

const source = `graph LR
    subgraph C中心
        主[主<br/>Primary]
        备[备<br/>Backup]
        主 -.->|强同步| 备
    end
    subgraph 天翼云
        A[备份A<br/>Backup A]
        B[备份B<br/>Backup B]
        A -.-> B
    end

    备 -.->|备份| A
    备 -.->|备份| B

    style 主 fill:#ADD8E6
    style 备 fill:#FFFACD
    style A fill:#FFDAB9
    style B fill:#FFDAB9`;

const normalized = normalizeBeautifulMermaidSource(source);

assert.match(normalized, /subgraph sg_1\["C中心"\]/);
assert.match(normalized, /subgraph sg_2\["天翼云"\]/);
assert.match(normalized, /n_1\[主<br\/>Primary\]/);
assert.match(normalized, /n_2\[备<br\/>Backup\]/);
assert.match(normalized, /n_1 -\.\->\|强同步\| n_2/);
assert.match(normalized, /n_2 -\.\->\|备份\| A/);
assert.match(normalized, /style n_1 fill:#ADD8E6/);
assert.match(normalized, /style n_2 fill:#FFFACD/);
assert.doesNotMatch(normalized, /\n\s*style 主 /);
assert.doesNotMatch(normalized, /\n\s*style 备 /);

const svg = renderMermaidSVG(normalized);

assert.match(svg, /data-id="n_1"/);
assert.match(svg, /data-id="n_2"/);
assert.match(svg, /data-id="sg_1"/);
assert.match(svg, /data-id="sg_2"/);
assert.doesNotMatch(svg, />style<\/text>/);
assert.doesNotMatch(svg, /data-id="style"/);
