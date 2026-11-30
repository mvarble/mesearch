<script lang="ts">
    import type { DocumentLink } from '../documents';
    import { renderMixed } from '../tex';
    import Icon from './Icon.svelte';

    let { prev, next }: { prev?: DocumentLink; next?: DocumentLink } = $props();
</script>

{#if prev || next}
    <nav class="prev-next" aria-label="Previous and next pages">
        {#if prev}
            <a class="prev" href={prev.href}>
                <span class="label"><Icon name="arrowLeft" size={14} /> Previous</span>
                <span class="title">{@html renderMixed(prev.title)}</span>
            </a>
        {/if}
        {#if next}
            <a class="next" href={next.href}>
                <span class="label">Next <Icon name="arrowRight" size={14} /></span>
                <span class="title">{@html renderMixed(next.title)}</span>
            </a>
        {/if}
    </nav>
{/if}

<style>
    /*
     * Properties:
     *   --prev-next-border  around each link (--border)
     *   --prev-next-hover   around the link under the pointer (--fg-accent)
     */
    .prev-next {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--space-4);
        margin-top: var(--space-6);

        a {
            display: flex;
            flex-direction: column;
            gap: var(--space-1);
            padding: var(--space-4);
            border: 1px solid var(--prev-next-border, var(--border));
            border-radius: var(--radius);

            &:hover {
                border-color: var(--prev-next-hover, var(--fg-accent));
                text-decoration: none;
            }
        }

        .next {
            grid-column: 2;
            text-align: right;
            align-items: flex-end;
        }

        .label {
            display: inline-flex;
            align-items: center;
            gap: var(--space-1);
            font: var(--font-tiny);
            color: var(--fg-3);
        }

        .title {
            font-weight: 600;
            color: var(--fg-1);
        }
    }
</style>
