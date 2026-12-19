import { cms } from '$cms';

import { resolve } from '$app/paths';
import { markdownHrefOf } from '../../lib/documents';
import { ARCHIVE, LLMS, MATH, SITE, TRACKS } from '$site';
import type { RequestHandler } from '../../lib/kit';

export const prerender = true;

// The index format of https://llmstxt.org: a title, a one-paragraph summary, then one section per
// track, the math notes (where the site keeps any) and the archive, listing each document's Markdown with its summary, in
// reading order. A track with parts lists its pages under a heading for each part. Links
// are absolute when the build knows where the site is hosted (`SITE_URL=https://example.org`),
// and root-relative otherwise.
export const GET: RequestHandler = () => {
    const origin = (process.env.SITE_URL ?? '').replace(/\/$/, '');
    const link = (key: string) => `${origin}${markdownHrefOf(key)}`;
    const lines = [
        `# ${SITE.name}`,
        '',
        `> ${SITE.description}`,
        '',
        `Every document below links to its Markdown source. ${LLMS.about} ` +
            `Everything concatenated: ${origin}${resolve('/llms-full.txt')}`,
        `Source: ${SITE.repo}`,
    ];
    type Listed = { key: string; title: string; summary: string };
    const list = (docs: Listed[]) => {
        for (const doc of docs) lines.push(`- [${doc.title}](${link(doc.key)}): ${doc.summary}`);
    };
    const section = (title: string, blurb: string, docs: Listed[]) => {
        lines.push('', `## ${title}`, '', blurb, '');
        list(docs);
    };
    for (const track of TRACKS) {
        if (!track.parts?.length) {
            section(track.title, track.blurb, cms.pages.list(track.id));
            continue;
        }
        lines.push('', `## ${track.title}`, '', track.blurb);
        for (const part of track.parts) {
            const pages = cms.pages.list(track.id, part.id);
            if (!pages.length) continue;
            lines.push('', `### ${part.title}`, '', part.blurb, '');
            list(pages);
        }
    }
    if (MATH) section(MATH.title, MATH.blurb, cms.math.list());
    section(
        ARCHIVE.title,
        ARCHIVE.blurb,
        cms.archive.list().flatMap((entry) => [
            { ...entry, summary: `(${entry.status}) ${entry.summary}` },
            ...cms.archive.documents(entry.key).map((doc) => ({
                ...doc,
                title: `${entry.title}: ${doc.title}`,
            })),
        ]),
    );
    return new Response(lines.join('\n') + '\n', {
        headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
};
