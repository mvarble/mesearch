// `workflow.md` as `renderWorkflow` writes it: rule 4 says which areas open at which stage, and
// reads as a sentence whichever areas the project has.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

import type { WorkflowConfig } from '../../src/engine/config.ts';
import { renderWorkflow } from '../../src/sync/render.ts';

const template = fs.readFileSync(
    new URL('../../agents/reference/workflow.md', import.meta.url),
    'utf8',
);

const config = (overrides: Partial<WorkflowConfig> = {}): WorkflowConfig => ({
    project: 'demo',
    code: [/^src\//],
    describe: { code: '`src/`' },
    kinds: {
        feature: { stages: ['writeup', 'build', 'publish'], describe: 'something new' },
    },
    stages: {
        writeup: { document: true, unlocks: ['math'] },
        build: { unlocks: ['code'] },
        publish: { unlocks: ['pages'] },
    },
    ...overrides,
});

// Rule 4's sentences, one to a line, as they stand under its heading.
function areas(config: WorkflowConfig): string[] {
    const lines = renderWorkflow(template, config).split('\n');
    const at = lines.indexOf('4. **Areas open as the entry advances.**');
    assert.ok(at >= 0, 'rule 4 is there');
    const rule: string[] = [];
    for (const line of lines.slice(at + 1)) {
        if (!line.startsWith('   ')) break;
        rule.push(line.trim());
    }
    return rule;
}

const housekeeping =
    'Without an active entry, code is closed and the rest is open for housekeeping.';

test('rule 4 names the math notes, the code and the pages, each with its verb', () => {
    assert.deepEqual(areas(config()), [
        'The math notes (`site/content/math/`) open at `writeup`; the code (`src/`) opens at ' +
            '`build`; the pages (the rest of `site/content/`) open at `publish`.',
        housekeeping,
    ]);
});

test('rule 4 reads as a sentence without math notes', () => {
    assert.deepEqual(areas(config({ math: false })), [
        'The code (`src/`) opens at `build`; the pages (the rest of `site/content/`) open at ' +
            '`publish`.',
        housekeeping,
    ]);
});

test('rule 4 reads as a sentence with only the pages', () => {
    const only = config({
        math: false,
        kinds: { decision: { stages: ['writeup', 'publish'], describe: 'an argued position' } },
        stages: { writeup: { document: true }, publish: { unlocks: ['pages'] } },
    });
    assert.deepEqual(areas(only), [
        'The pages (the rest of `site/content/`) open at `publish`.',
        housekeeping,
    ]);
});

test('rule 4 leaves out a sentence of areas when no stage opens one', () => {
    const none = config({
        kinds: { decision: { stages: ['writeup'], describe: 'an argued position' } },
        stages: { writeup: { document: true } },
    });
    assert.deepEqual(areas(none), [housekeeping]);
});

test('rule 4 says which stages open an area, where there are several', () => {
    const both = config({
        kinds: {
            feature: { stages: ['math', 'build', 'publish'], describe: 'something new' },
            decision: { stages: ['writeup', 'publish'], describe: 'an argued position' },
        },
        stages: {
            math: { document: true, unlocks: ['math'] },
            writeup: { document: true, unlocks: ['math'] },
            build: { unlocks: ['code'] },
            publish: { unlocks: ['pages'] },
        },
    });
    assert.match(
        areas(both)[0]!,
        /^The math notes \(`site\/content\/math\/`\) open at `math` \(or `writeup`\); the code/,
    );
});
