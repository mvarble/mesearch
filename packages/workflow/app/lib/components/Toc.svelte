<script lang="ts">
    import type { Heading } from '../documents';
    import { renderMixed } from '../tex';

    let { headings }: { headings: Heading[] } = $props();

    // Scroll-spy: the active entry is the last heading above the top third of the viewport.
    let active = $state<string | undefined>();

    $effect(() => {
        const elements = headings
            .map((h) => document.getElementById(h.slug))
            .filter((el): el is HTMLElement => el !== null);
        const update = () => {
            const line = window.innerHeight / 3;
            let current = elements[0]?.id;
            for (const el of elements) {
                if (el.getBoundingClientRect().top <= line) current = el.id;
            }
            active = current;
        };
        update();
        window.addEventListener('scroll', update, { passive: true });
        return () => window.removeEventListener('scroll', update);
    });
</script>

{#if headings.length}
    <nav class="toc" aria-label="On this page">
        <p class="toc-title">On this page</p>
        <ol>
            {#each headings as h (h.slug)}
                <li class="depth-{h.depth}">
                    <a href="#{h.slug}" aria-current={active === h.slug ? 'location' : undefined}
                        >{@html renderMixed(h.title)}</a
                    >
                </li>
            {/each}
        </ol>
    </nav>
{/if}

<style>
    /*
     * Properties:
     *   --toc-link          a heading (--fg-3)
     *   --toc-link-current  the heading the reader is at (--fg-accent)
     */
    .toc {
        position: sticky;
        top: calc(var(--topbar-height) + var(--space-8));
        max-height: calc(100vh - var(--topbar-height) - var(--space-12));
        overflow-y: auto;
        font: var(--font-small);

        .toc-title {
            font: var(--font-tiny);
            text-transform: uppercase;
            letter-spacing: 0.06em;
            color: var(--fg-1);
            margin-bottom: var(--space-2);
        }

        ol {
            list-style: none;
            border-left: 1px solid var(--border);
        }

        a {
            display: block;
            padding: 0.2rem var(--space-3);
            color: var(--toc-link, var(--fg-3));
            margin-left: -1px;
            border-left: 1px solid transparent;

            &:hover {
                color: var(--fg-1);
                text-decoration: none;
            }

            &[aria-current='location'] {
                color: var(--toc-link-current, var(--fg-accent));
                border-left-color: var(--toc-link-current, var(--fg-accent));
            }
        }

        .depth-3 a {
            padding-left: var(--space-6);
            font-size: 0.8rem;
        }
    }
</style>
