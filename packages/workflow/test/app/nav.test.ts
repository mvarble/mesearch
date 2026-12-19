// The navigation, built from the example's site: its `start` track is read in parts, its other
// tracks by `order` alone, and its mathematics in parts.
import { describe, expect, it, vi } from 'vitest';

import { navigation, type NavItem } from '../../app/lib/nav';

// The served `$cms` reads the content through the Vite plugin's process, which a test's worker is
// not; the same content is built here, with the preset as `docsSite()` sets it up.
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

const sections = navigation();
const section = (id: string) => sections.find((s) => s.id == id)!;
const keys = (items: NavItem[]) => items.map((item) => item.key);

describe('navigation', () => {
    it('lists a track with parts by part, each linking to its first page and holding them all', () => {
        const { items } = section('start');
        expect(keys(items)).toEqual(['start-part/reading', 'start-part/process']);
        const [reading, process] = items;
        expect(reading!.title).toBe('Reading');
        expect(keys(reading!.children!)).toEqual(['start/reading-these-docs']);
        expect(reading!.href).toBe(reading!.children![0]!.href);
        expect(keys(process!.children!)).toEqual(['start/how-skoro-is-developed']);
    });

    it('lists a track without parts as it always has, page by page', () => {
        const { items } = section('guide');
        expect(keys(items)).toEqual(['guide/first-model']);
        expect(items[0]!.children).toBeUndefined();
    });

    it('lists the math notes by part as before', () => {
        expect(keys(section('math').items)).toEqual(['math-part/geometry']);
        expect(keys(section('math').items[0]!.children!)).toEqual([
            'math/tangent-space',
            'math/retraction',
        ]);
    });

    it('places the math notes after the last track, and the archive last', () => {
        expect(sections.map((s) => s.id)).toEqual([
            'start',
            'guide',
            'concepts',
            'reference',
            'math',
            'archive',
        ]);
        expect(section('math')).toMatchObject({ title: 'Mathematics', href: '/math' });
    });

    it('carries no track’s parts into its section', () => {
        expect(section('start')).not.toHaveProperty('parts');
    });
});
