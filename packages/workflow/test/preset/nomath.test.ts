// A project without math notes (`math: false`): nothing under `content/math/` is a note, and the
// name is free for a track. The fixture keeps a `content/math/` left behind, and a page that leans
// on it by a bare slug, a link to the notes' page and a link to a note.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

import { buildStore, type ResolvedRef } from '@mvarble/mesearch-cms';

import { docsPreset, type SitePresetOptions } from '../../src/site/preset/index.ts';
import { bind } from '../../src/site/preset/runtime.ts';
import type { SiteSnapshot } from '../../src/site/preset/types.ts';

const root = fileURLToPath(new URL('./fixture-nomath', import.meta.url));

function build(options: Partial<SitePresetOptions>) {
    const preset = docsPreset({
        tracks: ['guide'],
        dates: () => undefined,
        warn: () => {},
        ...options,
    });
    const store = buildStore({ root, preset });
    const snapshot = preset.snapshot(store) as SiteSnapshot;
    const sections = store
        .refsOf('content/guide/notes/index.md')
        .filter((ref: ResolvedRef) => ref.resolver == 'section')
        .map((ref) => (ref.target as { formats: { title: string } }).formats.title);
    return {
        cms: bind(snapshot),
        snapshot,
        sections,
        messages: store.diagnostics.map((d) => d.message),
    };
}

const bareSlug =
    "content/guide/notes/index.md: `depends_on` entry 'stray' names no page or entry or entry-document.";

test('with math notes, `content/math/` holds them, as it always has', () => {
    const { cms, snapshot, sections, messages } = build({ parts: [] });
    assert.equal(cms.get('math/stray')?.kind, 'math');
    assert.deepEqual(
        cms.math.list().map((note) => note.key),
        ['math/stray'],
    );
    assert.deepEqual(cms.get('guide/notes')?.dependsOn, ['math/stray']);
    assert.deepEqual(sections, ['Mathematics']);
    assert.deepEqual(snapshot.graph.nodes, ['math/stray']);
    assert.deepEqual(messages, []);
    assert.throws(() => build({ tracks: ['guide', 'math'] }), /'math' cannot be a track/);
});

test('with `math: false`, a `content/math/` that is no track is not read', () => {
    const { cms, snapshot, sections, messages } = build({ math: false, parts: ['ignored'] });
    assert.equal(cms.get('math/stray'), undefined);
    assert.deepEqual(cms.math.list(), []);
    assert.deepEqual(snapshot.parts, [], 'the parts of the mathematics are ignored');
    assert.deepEqual(snapshot.graph, { nodes: [], edges: [] });
    assert.deepEqual(
        cms
            .all()
            .map((doc) => doc.key)
            .toSorted(),
        ['archive/first', 'guide/notes', 'guide/start'],
    );
    // The notes' page and a note are links to nothing, and a bare slug names nothing.
    assert.deepEqual(sections, []);
    assert.deepEqual(messages, [
        "'math' does not resolve to a page in the site (see 'content/guide/notes/index.md').",
        "'math/stray' does not resolve to a page in the site (see 'content/guide/notes/index.md').",
        bareSlug,
    ]);
});

test('with `math: false`, `math` may be a track, and its folder holds its pages', () => {
    const { cms, sections, messages } = build({
        math: false,
        tracks: ['guide', 'math'],
        sectionTitles: { math: 'Mathematics, in pages' },
    });
    assert.equal(cms.get('math/stray')?.kind, 'page');
    assert.deepEqual(
        cms.pages.list('math').map((page) => page.key),
        ['math/stray'],
    );
    assert.deepEqual(cms.math.list(), []);
    assert.deepEqual(sections, ['Mathematics, in pages']);
    // A bare slug still names no page, though `math/stray` is one.
    assert.deepEqual(messages, [bareSlug]);
    assert.throws(
        () => build({ math: false, tracks: ['guide', 'archive'] }),
        /'archive' cannot be a track/,
    );
});
