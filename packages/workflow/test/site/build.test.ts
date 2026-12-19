// End to end, a project that gives up its math notes: `mesearch-wf init`, then `math: false` in its
// workflow config, `MATH` taken out of its `site.ts`, and its notes folded into a track but one
// left behind in `content/math/`. Its build refuses the Mathematics routes the first sync wrote, the
// next sync removes them, and the site then builds and type-checks with no Mathematics anywhere.
// It builds with the example's installed packages, this one among them as `pnpm build` left it,
// so it needs `pnpm build` first.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { init } from '../../src/sync/init.ts';

const packageDir = fileURLToPath(new URL('../..', import.meta.url));
const modules = path.resolve(packageDir, '../../docs-example/site/node_modules');

// The newest modification time under `dir`, of files matching `pattern`.
function newest(dir: string, pattern: RegExp): number {
    return Math.max(
        0,
        ...fs
            .readdirSync(dir, { recursive: true, encoding: 'utf8' })
            .filter((rel) => pattern.test(rel))
            .map((rel) => fs.statSync(path.join(dir, rel)).mtimeMs),
    );
}

before(() => {
    const built = newest(path.join(packageDir, 'dist'), /\.js$/);
    assert.ok(
        built >= newest(path.join(packageDir, 'src'), /\.ts$/),
        'dist/ is older than src/: run `pnpm build` first',
    );
});

const root = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'wf-nomath-')), 'demo');
const site = path.join(root, 'site');
const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');
const write = (rel: string, text: string) => {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), text);
};
const replace = (rel: string, from: string | RegExp, to: string) => {
    const text = read(rel);
    assert.ok(typeof from == 'string' ? text.includes(from) : from.test(text), `${rel}: ${from}`);
    write(rel, text.replace(from, to));
};
const run = (...args: string[]) =>
    spawnSync(process.execPath, args, { cwd: site, encoding: 'utf8', env: { ...process.env } });
const build = () => run('node_modules/vite/bin/vite.js', 'build', '--logLevel', 'error');

const page = (title: string, order: number) =>
    `---\ntitle: ${title}\nsummary: ${title}, in a sentence.\norder: ${order}\ncreated: 2026-01-01\n---\n\nWhat ${title.toLowerCase()} says.\n`;

test('a project that sets `math: false` after init', async (t) => {
    fs.mkdirSync(root, { recursive: true });
    await init(root);
    fs.symlinkSync(modules, path.join(site, 'node_modules'), 'dir');

    replace('workflow.config.ts', "project: 'demo',", "project: 'demo',\n    math: false,");
    replace('site/src/lib/site.ts', /\/\/ The math notes' section[\s\S]*?\n\};\n\n/, '');
    replace('site/src/routes/+page.svelte', 'ARCHIVE, MATH, SITE', 'ARCHIVE, SITE');
    // The card stays, to show that it shows nothing.
    replace('site/src/routes/+page.svelte', 'blurb={MATH.blurb}', 'blurb=""');
    write('site/content/start/welcome/index.md', page('Welcome', 1));
    write('site/content/start/geometry/index.md', page('Geometry', 2));
    write('site/content/math/stray/index.md', page('A stray note', 1));

    await t.test('the build refuses the Mathematics routes the first sync wrote', () => {
        assert.ok(fs.existsSync(path.join(site, 'src/routes/math/+page.svelte')));
        const refused = build();
        assert.notEqual(refused.status, 0);
        assert.match(
            refused.stderr,
            /src\/routes\/math holds the Mathematics pages, though workflow\.config\.ts sets `math: false`: `mesearch-wf sync` removes them\./,
        );
    });

    await t.test('the next sync removes them', () => {
        // As a project runs it, in `site/`: a process of its own, which reads the config afresh.
        const synced = run(path.join(packageDir, 'dist/cli.js'), 'sync');
        assert.equal(synced.status, 0, synced.stderr);
        const removed = [...synced.stdout.matchAll(/^ {2}removed {2}(\S+)/gm)].map((m) => m[1]);
        assert.deepEqual(removed.toSorted(), [
            'site/src/routes/math/+page.server.ts',
            'site/src/routes/math/+page.svelte',
            'site/src/routes/math/[slug=slug]/+page.server.ts',
            'site/src/routes/math/[slug=slug]/+page.svelte',
            'site/src/routes/math/[slug=slug]/+page.ts',
        ]);
        assert.ok(!fs.existsSync(path.join(site, 'src/routes/math/+page.svelte')));
        const managed = Object.keys(JSON.parse(read('.workflow/managed.json')).files);
        assert.ok(!managed.some((rel) => rel.startsWith('site/src/routes/math/')));
        assert.ok(managed.includes('site/src/routes/archive/+page.svelte'));
    });

    await t.test('the site builds with no Mathematics section, page or listing', () => {
        const built = build();
        assert.equal(built.status, 0, built.stderr);
        const out = (rel: string) => path.join(site, 'build', rel);
        for (const rel of ['index.html', 'start/welcome/index.html', 'archive/index.html']) {
            assert.ok(fs.existsSync(out(rel)), `${rel} is built`);
        }
        assert.ok(!fs.existsSync(out('math')), '/math is not prerendered');
        const home = fs.readFileSync(out('index.html'), 'utf8');
        assert.doesNotMatch(home, /Mathematics|href="\/math/);
        assert.match(home, /Start here/);
        const llms = fs.readFileSync(out('llms.txt'), 'utf8');
        assert.doesNotMatch(llms, /Mathematics|\/math\//);
        assert.match(llms, /^## Start here$/m);
        assert.match(llms, /^## Archive$/m);
        assert.doesNotMatch(fs.readFileSync(out('llms-full.txt'), 'utf8'), /stray/i);
    });

    await t.test('and type-checks without them', () => {
        const synced = run('node_modules/@sveltejs/kit/svelte-kit.js', 'sync');
        assert.equal(synced.status, 0, synced.stderr);
        const checked = run(
            'node_modules/svelte-check/bin/svelte-check',
            '--tsconfig',
            './tsconfig.json',
            '--output',
            'machine',
        );
        assert.equal(checked.status, 0, checked.stdout + checked.stderr);
        assert.match(checked.stdout, / 0 ERRORS /);
    });
});
