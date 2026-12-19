// What `docsSite()` asks of a site's `src/lib/site.ts`, and what it serves as `$site`, with and
// without `math: false` in the workflow config.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

import type { Plugin } from 'vite';

import { docsSite } from '../../src/site/vite.ts';

const MATH = `export const MATH = { id: 'math', title: 'Mathematics', short: 'Math', blurb: 'Notes.' };`;

// A repository with a site holding what `docsSite()` reads, and the workflow config given.
function project(options: { math?: string | false; exportsMath?: boolean } = {}) {
    const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'wf-site-'));
    const root = path.join(repo, 'site');
    const write = (rel: string, text: string) => {
        fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
        fs.writeFileSync(path.join(root, rel), text);
    };
    write(
        'src/lib/site.ts',
        [
            `export const SITE = { name: 'demo', repo: 'https://example.org/demo' };`,
            `export const TRACKS = [{ id: 'guide', title: 'Guide' }];`,
            ...(options.exportsMath ? [MATH, 'export const MATH_PARTS = [];'] : []),
            `export const ARCHIVE = { id: 'archive', title: 'Archive' };`,
            'export const DOCUMENTS = [];',
            '',
        ].join('\n'),
    );
    write('katex.config.ts', 'export default { macros: {} };\n');
    const math = options.math === undefined ? '' : `math: ${JSON.stringify(options.math)}, `;
    fs.writeFileSync(
        path.join(repo, 'workflow.config.ts'),
        `export default { project: 'demo', ${math}code: [], kinds: {}, stages: {} };\n`,
    );
    return { root, write };
}

// The `$site` module, as the plugin serves it.
async function siteModule(root: string): Promise<string> {
    const plugins = await docsSite({ root, contentDir: 'content' });
    const plugin = plugins.find((p) => p.name == 'mesearch-workflow:site')! as Plugin & {
        load(id: string): string;
    };
    return plugin.load('\0$site');
}

test('a site whose workflow keeps math notes must export `MATH`', async () => {
    for (const math of [undefined, 'notes'] as const) {
        const { root } = project({ math });
        await assert.rejects(docsSite({ root }), /src\/lib\/site\.ts exports no `MATH`\./);
    }
});

test('with math notes, `$site` re-exports the site’s `MATH`, as it always has', async () => {
    const { root } = project({ exportsMath: true });
    const code = await siteModule(root);
    assert.match(code, /^export \{ SITE, TRACKS, MATH, ARCHIVE, DOCUMENTS, MATH_PARTS \} from /m);
    assert.doesNotMatch(code, /export const MATH\b/);
});

test('with `math: false`, `MATH` is not required, and `$site` has none', async () => {
    const { root } = project({ math: false });
    const code = await siteModule(root);
    assert.match(code, /^export \{ SITE, TRACKS, ARCHIVE, DOCUMENTS \} from /m);
    assert.match(code, /^export const MATH = undefined;$/m);
    assert.match(code, /^export const MATH_PARTS = \[\];$/m);
});

test('with `math: false`, a `MATH` the site still exports is ignored, and said so once', async (t) => {
    const warn = t.mock.method(console, 'warn', () => {});
    const { root } = project({ math: false, exportsMath: true });
    const code = await siteModule(root);
    // A build makes the plugins twice.
    await siteModule(root);
    assert.match(code, /^export \{ SITE, TRACKS, ARCHIVE, DOCUMENTS \} from /m);
    assert.match(code, /^export const MATH = undefined;$/m);
    assert.match(code, /^export const MATH_PARTS = \[\];$/m);
    const messages = warn.mock.calls.map((call) => String(call.arguments[0]));
    assert.deepEqual(
        messages.map((message) => message.replace(/^.* exports /, '')),
        [
            '`MATH`, which `math: false` leaves unused.',
            '`MATH_PARTS`, which `math: false` leaves unused.',
        ],
    );
});

test('with `math: false`, the build refuses the Mathematics routes an earlier sync wrote', async () => {
    const { root, write } = project({ math: false });
    write('src/routes/math/+page.svelte', '<!-- Managed by @mvarble/mesearch-workflow, ... -->\n');
    await assert.rejects(
        docsSite({ root }),
        /src\/routes\/math holds the Mathematics pages, though workflow\.config\.ts sets `math: false`: `mesearch-wf sync` removes them\./,
    );
    // A route of the site's own there is its business.
    const own = project({ math: false });
    own.write('src/routes/math/+page.svelte', '<p>Mine.</p>\n');
    await docsSite({ root: own.root });
});
