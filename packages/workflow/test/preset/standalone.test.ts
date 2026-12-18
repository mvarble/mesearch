// An archive entry stands alone: its documents refer to the entry itself and to earlier, done
// entries, and never to math notes or pages.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

import { buildStore } from '@mvarble/mesearch-cms';

import { docsPreset } from '../../src/site/preset/index.ts';

const root = fileURLToPath(new URL('./fixture-standalone', import.meta.url));
const dates = () => undefined;

const options = (standalone: boolean) => ({ tracks: ['guide'], dates, standalone });

function build(standalone: boolean) {
    const warnings: string[] = [];
    const warn = (message: string) => warnings.push(message);
    const preset = docsPreset({ ...options(standalone), warn });
    const store = buildStore({ root, preset });
    return { warnings, warn, errors: store.diagnostics.map((d) => d.message), preset, store };
}

const outside = (file: string, what: string, target: string) =>
    `content/archive/${file}: ${what} '${target}' outside its entry; an archive entry stands alone ` +
    '(it may refer to earlier, done entries).';

const expected = [
    outside('first/index.md', 'links to', 'archive/second'),
    outside('third/math.md', '`depends_on` names', 'math/note'),
    outside('third/math.md', 'links to', 'archive/first/math'),
    outside('third/math.md', 'links to', 'guide/start'),
    outside('third/math.md', 'links to', 'guide'),
    outside('third/math.md', 'links to', 'math/note'),
    outside('third/math.md', 'links to', 'eq:math/note/fact'),
];

test('an entry refers to itself and to entries done by the day it started, or that it revises', () => {
    const { warnings, errors } = build(true);
    const standalone = errors.filter((message) => message.includes('stands alone'));
    assert.deepEqual(standalone.toSorted(), expected.toSorted());
    // `second` started the day `first` finished; `fourth` revises `first`.
    assert.ok(!errors.some((message) => message.includes('archive/second/')));
    assert.ok(!errors.some((message) => message.includes('archive/fourth/')));
    assert.deepEqual(warnings, []);
});

test('until a project says its entries stand alone, a link out of one is a warning, given once', () => {
    const { warnings, warn, errors, preset } = build(false);
    assert.ok(!errors.some((message) => message.includes('stands alone')));
    assert.deepEqual(warnings.toSorted(), expected.toSorted());
    // A dev server's rescan does not repeat them, nor a build's second pass, which makes a preset
    // again.
    buildStore({ root, preset });
    buildStore({ root, preset: docsPreset({ ...options(false), warn }) });
    assert.equal(warnings.length, expected.length);
});
