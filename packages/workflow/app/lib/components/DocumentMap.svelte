<script lang="ts">
    import {
        Graph,
        type GraphLegend,
        type GraphLink,
        type GraphNode,
        type IndexEntry,
    } from '@mvarble/mesearch-ui';

    import { MATH } from '$site';
    import { MAP_TUNING } from '../map';

    // mesearch's map of documents: math notes, and the archive documents that build on them, shown
    // on the Mathematics and Archive pages alike. Solid arrows run from what a document builds on
    // to the document; dashed lines join documents that link to each other. In a site without math
    // notes it maps the archive's documents alone, and its legend names no notes. Its colours are
    // the site's tokens, handed to the map below.
    let {
        nodes,
        links,
        entries,
    }: { nodes: GraphNode[]; links: GraphLink[]; entries: Record<string, IndexEntry> } = $props();

    const legend: GraphLegend = {
        kinds: [
            ...(MATH ? [{ kind: 'math', label: 'Math note', shape: 'pill' } as const] : []),
            { kind: 'entry-document', label: 'Archive document', shape: 'card' },
        ],
        solid: 'builds on',
        dashed: 'links to',
        from: 'Builds on',
        to: 'Built on by',
        related: 'Linked',
        empty: `${MATH ? 'Notes' : 'Documents'} will appear here as they are written.`,
    };
</script>

<div class="document-map">
    <Graph {nodes} {links} {entries} {legend} tuning={MAP_TUNING} />
</div>

<style>
    /*
     * Properties:
     *   --map-math            a math note (--graph-blue)
     *   --map-entry-document  an archive document (--graph-orange)
     *   It hands mesearch-ui's map the site's tokens under the names the map reads.
     */
    .document-map {
        margin: var(--space-6) 0;

        --ink: var(--fg-1);
        --ink-soft: var(--fg-2);
        --muted: var(--fg-3);
        --faint: var(--fg-4);
        --rule: var(--border);
        --rule-strong: var(--border-strong);
        --paper: var(--bg-1);
        --paper-raised: var(--bg-2);
        --paper-sunken: var(--bg-3);
        --accent: var(--fg-accent);
        --accent-soft: var(--bg-accent-soft);
        --font-ui: var(--font-family-ui);
        --font-serif: var(--font-family-body);
        --font-size-ui: var(--font-size-small);
        --font-size-eyebrow: var(--font-size-tiny);
        --radius-large: var(--radius-lg);
        --shadow: var(--shadow-md);
        --shadow-strong: var(--shadow-md);
        --sequence: var(--fg-accent);
        --graph-background: var(--bg-2);
        --graph-grid: color-mix(in srgb, var(--fg-3) 8%, transparent);
        --graph-edge: var(--border-strong);
        --graph-edge-strong: var(--fg-3);
        --graph-node: var(--bg-1);
        --graph-label: var(--fg-1);

        /* One hue per kind, from the graph figures' palette and far apart on the wheel, so that the two
         * kinds tell apart at a glance in either theme. */
        & :global([class*='kind-']),
        & :global(.kind-math) {
            --kind: var(--map-math, var(--graph-blue));
            --kind-soft: color-mix(in srgb, var(--map-math, var(--graph-blue)) 12%, var(--bg-1));
        }

        & :global(.kind-entry-document) {
            --kind: var(--map-entry-document, var(--graph-orange));
            --kind-soft: color-mix(
                in srgb,
                var(--map-entry-document, var(--graph-orange)) 14%,
                var(--bg-1)
            );
        }
    }
</style>
