// A track read in parts: its pages name their part, are read part by part, and rest only on the
// pages before them in that order. A track without parts is read by `order` alone.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

import { buildStore } from '@mvarble/mesearch-cms';

import { docsPreset } from '../../src/site/preset/index.ts';
import { bind } from '../../src/site/preset/runtime.ts';
import type { SitePage, SiteSnapshot } from '../../src/site/preset/types.ts';

const root = fileURLToPath(new URL('./fixture-parts', import.meta.url));
const dates = () => undefined;
const preset = docsPreset({
    tracks: ['book', 'notes'],
    trackParts: { book: ['basics', 'advanced'] },
    dates,
});
const store = buildStore({ root, preset });
const snapshot = preset.snapshot(store) as SiteSnapshot;
const cms = bind(snapshot);
const messages = store.diagnostics.map((d) => d.message);
const has = (text: string) => messages.some((m) => m.includes(text));

test('a track with parts is read part by part, then by order, and its pages carry their part', () => {
    // `later` stands at 1 in its part, but its part comes second; a page without a part, or in a
    // part the track does not have, comes last, by its `order`.
    assert.deepEqual(
        cms.pages.list('book').map((page) => page.key),
        ['book/intro', 'book/second', 'book/later', 'book/closing', 'book/unknown', 'book/missing'],
    );
    assert.deepEqual(
        cms.pages.list('book', 'advanced').map((page) => page.key),
        ['book/later', 'book/closing'],
    );
    assert.deepEqual(cms.pages.parts('book'), ['basics', 'advanced']);
    assert.deepEqual(cms.pages.parts('notes'), []);
    assert.equal(cms.pages.position('book/later'), 3);
    assert.equal((cms.get('book/later') as SitePage).part, 'advanced');
    assert.equal((cms.get('notes/plain') as SitePage).part, '');
    // The order runs across the parts.
    const { prev, next } = cms.pages.neighbours('book/second');
    assert.equal(prev?.key, 'book/intro');
    assert.equal(next?.key, 'book/later');
    // The snapshot carries the parts of each track that has them.
    assert.deepEqual(snapshot.trackParts, { book: ['basics', 'advanced'] });
});

test('a page of a track with parts names one of them, and a page of a track without none', () => {
    const allowed = "must be one of the parts of the track 'book' (basics, advanced).";
    assert.ok(has(`content/book/missing/index.md: Page field \`part\` ${allowed}`));
    assert.ok(has(`content/book/unknown/index.md: Page field \`part\` ${allowed}`));
    assert.ok(
        has(
            "content/notes/stray/index.md: Page field `part` must be left out, since the track 'notes' has no parts.",
        ),
    );
    assert.ok(!has('content/notes/plain/index.md'));
    assert.ok(!has('content/book/intro/index.md'));
});

test('a page rests only on the pages before it, part by part', () => {
    assert.ok(
        has(
            "content/book/second/index.md: `depends_on` names 'book/later', which does not come before it in its track",
        ),
    );
    // `later` rests on `second`, of an earlier part, though `second`'s `order` is the higher.
    assert.ok(!has('content/book/later/index.md'));
    assert.equal(
        messages.filter((m) => m.includes('`depends_on`')).length,
        1,
        'only the one page out of order is reported',
    );
});

test('parts are given only for tracks', () => {
    assert.throws(
        () => docsPreset({ tracks: ['book'], trackParts: { nowhere: ['basics'] } }),
        /parts are given for 'nowhere', which is no track/,
    );
});
