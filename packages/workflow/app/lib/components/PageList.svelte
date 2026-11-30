<script lang="ts">
    import type { DocumentLink } from '../documents';
    import { STATUS_LABELS } from '$site';
    import { renderMixed } from '../tex';

    // The documents of a section, one row each.
    let {
        links,
        numbered = false,
        start = 1,
        empty,
    }: { links: DocumentLink[]; numbered?: boolean; start?: number; empty: string } = $props();
</script>

{#if links.length}
    <ol class="page-list" class:numbered {start}>
        {#each links as link, i (link.key)}
            <li>
                <a href={link.href}>
                    {#if numbered}<span class="index">{String(start + i).padStart(2, '0')}</span
                        >{/if}
                    <span class="title"
                        >{@html renderMixed(link.title)}{#if link.status}
                            <span class="chip status-{link.status}"
                                >{STATUS_LABELS[link.status]}</span
                            >{/if}</span
                    >
                    <span class="summary">{@html renderMixed(link.summary)}</span>
                </a>
            </li>
        {/each}
    </ol>
{:else}
    <p class="muted">{empty}</p>
{/if}

<style>
    /*
     * Properties:
     *   --page-list-border  around each page (--border)
     *   --page-list-hover   around the page under the pointer (--fg-accent)
     */
    .page-list {
        list-style: none;
        display: grid;
        gap: var(--space-2);

        a {
            display: grid;
            grid-template-columns: 2.5rem 1fr;
            column-gap: var(--space-2);
            padding: var(--space-4);
            border: 1px solid var(--page-list-border, var(--border));
            border-radius: var(--radius);

            &:hover {
                border-color: var(--page-list-hover, var(--fg-accent));
                text-decoration: none;
            }
        }

        &:not(.numbered) a {
            grid-template-columns: 1fr;
        }

        .title .chip {
            margin-left: var(--space-2);
            font-weight: 500;
        }

        .index {
            grid-row: span 2;
            font-family: var(--font-family-mono);
            color: var(--fg-4);
        }

        .title {
            font-weight: 600;
            color: var(--fg-1);
        }

        .summary {
            font: var(--font-small);
            color: var(--fg-3);
        }
    }
</style>
