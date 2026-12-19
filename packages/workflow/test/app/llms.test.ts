// `llms.txt`, built from the example's site, which keeps math notes: a section for them, between
// the tracks and the archive.
import { describe, expect, it, vi } from 'vitest';

import { GET } from '../../app/routes/llms.txt/+server';

vi.mock('$cms', async () => {
    const { buildStore } = await import('@mvarble/mesearch-cms');
    const { docsPreset } = await import('../../src/site/preset/index.ts');
    const { bind } = await import('../../src/site/preset/runtime.ts');
    const { MATH_PARTS, TRACKS } = await import('$site');
    const preset = docsPreset({
        tracks: TRACKS.map((track) => track.id),
        trackParts: Object.fromEntries(
            TRACKS.map((track) => [track.id, (track.parts ?? []).map((part) => part.id)]),
        ),
        parts: MATH_PARTS.map((part) => part.id),
        dates: () => undefined,
        warn: () => {},
    });
    const store = buildStore({ root: process.cwd(), preset });
    return { cms: bind(preset.snapshot(store) as Parameters<typeof bind>[0]) };
});

describe('llms.txt', () => {
    it('lists the math notes in a section of their own, before the archive', async () => {
        const text = await (await GET({} as never)).text();
        const headings = text.split('\n').filter((line) => line.startsWith('## '));
        expect(headings).toEqual([
            '## Start here',
            '## Guide',
            '## Concepts',
            '## Reference',
            '## Mathematics',
            '## Archive',
        ]);
        expect(text).toContain('- [Tangent spaces](/math/tangent-space.md): ');
    });
});
