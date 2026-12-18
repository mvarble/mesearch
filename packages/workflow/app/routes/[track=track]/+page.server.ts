import { error } from '@sveltejs/kit';
import { cms } from '$cms';

import { linkOf } from '../../lib/documents';
import { TRACKS } from '$site';
import type { EntryGenerator, PageServerLoad } from '../../lib/kit';

export const entries: EntryGenerator = () => TRACKS.map((t) => ({ track: t.id }));

// A track's pages in reading order, numbered through, and, where the track has parts, the same
// pages part by part.
export const load: PageServerLoad = ({ params }) => {
    const found = TRACKS.find((t) => t.id == params.track);
    if (!found) error(404, `No section named ${params.track}.`);
    const { parts = [], ...track } = found;
    return {
        track,
        pages: cms.pages.list(track.id).map(linkOf),
        parts: parts.map((part) => {
            const pages = cms.pages.list(track.id, part.id);
            return {
                ...part,
                pages: pages.map(linkOf),
                start: pages.length ? cms.pages.position(pages[0]!.key) : 1,
            };
        }),
    };
};
