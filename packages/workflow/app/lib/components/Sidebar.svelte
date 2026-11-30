<script lang="ts">
    import { page } from '$app/state';
    import type { NavItem, NavSection } from '../nav';

    let { open = $bindable(false) }: { open?: boolean } = $props();

    const sections = $derived(page.data.nav as NavSection[]);
    // Links are written without a trailing slash and pages are served with one, so the two are
    // compared without it.
    const bare = (path: string) => path.replace(/\/+$/, '');
    const here = $derived(bare(page.url.pathname));
    const under = (href: string) => here === bare(href) || here.startsWith(bare(href) + '/');

    // A section folded away lists its items only while the reader is in it.
    const shown = (section: NavSection) => !section.folded || under(section.href);
    // An item with children unfolds while the reader is on one of them, or under its `within`.
    const unfolded = (item: NavItem) =>
        !!item.children &&
        (item.children.some((child) => here === bare(child.href)) ||
            (item.within !== undefined && under(item.within)));
</script>

{#snippet link(item: NavItem, current: boolean)}
    <a href={item.href} aria-current={current ? 'page' : undefined} onclick={() => (open = false)}
        >{#if item.code}<code>{item.title}</code
            >{:else}{item.title}{/if}{#if item.status && item.status != 'done'}
            <span class="status-dot status-{item.status}" title={item.status}></span>{/if}</a
    >
{/snippet}

<nav id="sidebar" class="sidebar" class:open aria-label="Documentation">
    {#each sections as section (section.id)}
        <details open={section.items.length > 0 && shown(section)}>
            <summary>
                <a href={section.href}>{section.title}</a>
            </summary>
            {#if section.items.length && shown(section)}
                <ol>
                    {#each section.items as item (item.key)}
                        {@const unfold = unfolded(item)}
                        <li
                            class:nav-sub={item.sub}
                            class:nav-group={item.children}
                            class:unfolded={unfold}
                        >
                            <!-- A group's own link is the current page only when it is a document
                                 of its own (an entry), not when it stands for its first child. -->
                            {@render link(
                                item,
                                here === bare(item.href) &&
                                    !item.children?.some((child) => bare(child.href) === here),
                            )}
                            {#if unfold && item.children}
                                <ol>
                                    {#each item.children as child (child.key)}
                                        <li class="nav-child">
                                            {@render link(child, here === bare(child.href))}
                                        </li>
                                    {/each}
                                </ol>
                            {/if}
                        </li>
                    {/each}
                </ol>
            {/if}
        </details>
    {/each}
</nav>

{#if open}
    <button
        class="sidebar-scrim"
        type="button"
        aria-label="Close navigation"
        onclick={() => (open = false)}
    ></button>
{/if}

<style>
    /*
     * Properties:
     *   --sidebar-background    behind the navigation where it slides over the page (--bg-2)
     *   --sidebar-rule          its edge, and the line its links hang from (--border)
     *   --sidebar-link          a link (--fg-3)
     *   --sidebar-link-current  the page the reader is on (--fg-accent)
     * Its width is the --sidebar-width token's.
     */
    .sidebar {
        position: fixed;
        top: var(--topbar-height);
        bottom: 0;
        left: 0;
        z-index: 25;
        width: min(var(--sidebar-width), 85vw);
        overflow-y: auto;
        padding: var(--space-6) var(--space-4) var(--space-12);
        background: var(--sidebar-background, var(--bg-2));
        border-right: 1px solid var(--sidebar-rule, var(--border));
        transform: translateX(-100%);
        transition: transform 0.2s ease;

        &.open {
            transform: none;
            box-shadow: var(--shadow-md);
        }

        @media (min-width: 840px) {
            position: sticky;
            flex: 0 0 var(--sidebar-width);
            height: calc(100vh - var(--topbar-height));
            transform: none;
            background: transparent;
        }

        details + details {
            margin-top: var(--space-4);
        }

        summary {
            list-style: none;
            cursor: pointer;
            font: var(--font-tiny);
            text-transform: uppercase;
            letter-spacing: 0.06em;
            padding: var(--space-1) var(--space-2);

            &::-webkit-details-marker {
                display: none;
            }

            a {
                color: var(--fg-1);
            }
        }

        ol {
            list-style: none;
            margin-top: var(--space-1);
        }

        li a {
            display: block;
            font: var(--font-small);
            color: var(--sidebar-link, var(--fg-3));
            padding: 0.3rem var(--space-2) 0.3rem var(--space-3);
            border-left: 1px solid var(--sidebar-rule, var(--border));

            &:hover {
                color: var(--fg-1);
                border-left-color: var(--fg-4);
                text-decoration: none;
            }

            &[aria-current='page'] {
                color: var(--sidebar-link-current, var(--fg-accent));
                font-weight: 550;
                border-left: 2px solid var(--sidebar-link-current, var(--fg-accent));
                padding-left: calc(var(--space-3) - 1px);
            }
        }

        /* A group (a part of the mathematics, an entry of the archive) and, while it is unfolded, its
           children beneath it. */
        li.nav-group.unfolded > a {
            color: var(--fg-1);
            font-weight: 550;
        }

        li.nav-child a {
            padding-left: calc(2 * var(--space-3));

            &[aria-current='page'] {
                padding-left: calc(2 * var(--space-3) - 1px);
            }
        }

        ol ol {
            margin-top: 0;
        }

        /* A link listed under the one before it, as a crate's page under the page of the crates. */
        li.nav-sub a {
            padding-left: calc(2 * var(--space-3));

            &[aria-current='page'] {
                padding-left: calc(2 * var(--space-3) - 1px);
            }

            code {
                font-size: var(--font-size-mono);
                color: inherit;
                background: none;
                padding: 0;
            }
        }
    }

    .sidebar-scrim {
        position: fixed;
        inset: var(--topbar-height) 0 0 0;
        z-index: 20;
        background: hsla(220, 30%, 5%, 0.4);

        @media (min-width: 840px) {
            display: none;
        }
    }

    .status-dot {
        display: inline-block;
        width: 0.45em;
        height: 0.45em;
        margin-left: 0.4em;
        border-radius: 50%;
        vertical-align: middle;
        background: var(--callout-todo);

        &.status-abandoned {
            background: var(--fg-4);
        }
    }
</style>
