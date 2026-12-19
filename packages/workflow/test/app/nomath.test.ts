// A site whose workflow config sets `math: false`: the example's site, with `$site` as the plugin
// serves it then (no `MATH`, no `MATH_PARTS`) and the content read without math notes. Its
// `NAV.mathBefore` is set, and places nothing.
import { describe, expect, it, vi } from 'vitest';

import { resolve } from '$app/paths';
import { hrefOf } from '../../app/lib/documents';
import { navigation } from '../../app/lib/nav';
import { GET } from '../../app/routes/llms.txt/+server';

vi.mock('$site', async (importOriginal) => ({
    ...(await importOriginal<typeof import('$site')>()),
    MATH: undefined,
    MATH_PARTS: [],
    NAV: { mathBefore: 'guide' },
}));

vi.mock('$cms', async () => {
    const { buildStore } = await import('@mvarble/mesearch-cms');
    const { docsPreset } = await import('../../src/site/preset/index.ts');
    const { bind } = await import('../../src/site/preset/runtime.ts');
    const { TRACKS } = await import('$site');
    const preset = docsPreset({
        tracks: TRACKS.map((track) => track.id),
        trackParts: Object.fromEntries(
            TRACKS.map((track) => [track.id, (track.parts ?? []).map((part) => part.id)]),
        ),
        math: false,
        dates: () => undefined,
        warn: () => {},
    });
    const store = buildStore({ root: process.cwd(), preset });
    return { cms: bind(preset.snapshot(store) as Parameters<typeof bind>[0]) };
});

describe('a site without math notes', () => {
    it('has no Mathematics section in its navigation, wherever `NAV.mathBefore` points', () => {
        expect(navigation().map((section) => section.id)).toEqual([
            'start',
            'guide',
            'concepts',
            'reference',
            'archive',
        ]);
    });

    it('links a page of a track named `math` where the track’s route serves it', () => {
        expect(hrefOf('math/stray')).toBe(
            resolve('/[track=track]/[slug=slug]', { track: 'math', slug: 'stray' }),
        );
    });

    it('lists no math notes in llms.txt', async () => {
        const text = await (await GET({} as never)).text();
        const headings = text.split('\n').filter((line) => line.startsWith('## '));
        expect(headings).toEqual([
            '## Start here',
            '## Guide',
            '## Concepts',
            '## Reference',
            '## Archive',
        ]);
        expect(text).not.toMatch(/Mathematics\n|\/math\//);
    });
});
