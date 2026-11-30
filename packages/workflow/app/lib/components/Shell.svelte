<!--
    The frame every page is drawn in: the top bar, the navigation beside the content (but on the
    home page), and the footer. A site's `+layout.svelte` imports its stylesheet and renders its
    pages in this, giving what its `<head>` adds, such as a link preview's image, as `head`.
-->
<script lang="ts">
    import type { Snippet } from 'svelte';

    import { asset, resolve } from '$app/paths';
    import { page } from '$app/state';
    import { SITE } from '$site';
    import Sidebar from './Sidebar.svelte';
    import TopBar from './TopBar.svelte';

    let {
        origin = '',
        head,
        children,
    }: { origin?: string; head?: Snippet; children: Snippet } = $props();
    let menuOpen = $state(false);

    const landing = $derived(page.route.id === '/');
</script>

<svelte:head>
    <link rel="alternate" type="text/plain" title="llms.txt" href={resolve('/llms.txt')} />
    <link rel="icon" href={asset('/favicon.svg')} />
    <meta property="og:site_name" content={SITE.name} />
    <meta property="og:type" content="website" />
    {#if origin}<meta property="og:url" content={origin + page.url.pathname} />{/if}
    {@render head?.()}
</svelte:head>

<a class="skip-link" href="#content">Skip to content</a>
<TopBar bind:menuOpen showMenu={!landing} />

<div class="shell" class:landing>
    {#if !landing}
        <Sidebar bind:open={menuOpen} />
    {/if}
    <main id="content">
        {@render children()}
    </main>
</div>

<footer class="site-footer">
    <p>
        {SITE.name} is developed at
        <a href={SITE.repo} rel="external">{SITE.repo.replace('https://', '')}</a>.
    </p>
    <p>
        For language models: <a href={resolve('/llms.txt')}>llms.txt</a> (index) ·
        <a href={resolve('/llms-full.txt')}>llms-full.txt</a> (every page, as Markdown).
    </p>
</footer>

<style>
    /*
     * Properties:
     *   --footer-color   the footer's text (--fg-3)
     *   --footer-border  the rule above it (--border)
     */
    .skip-link {
        position: absolute;
        left: var(--space-4);
        top: -3rem;
        z-index: 100;
        padding: var(--space-2) var(--space-4);
        background: var(--bg-accent);
        color: var(--fg-on-accent);
        border-radius: var(--radius);

        &:focus {
            top: var(--space-2);
        }
    }

    .shell {
        flex: 1;
        display: flex;
        width: 100%;
        max-width: var(--page-max-width);
        margin: 0 auto;

        &.landing {
            max-width: none;
        }
    }

    main {
        flex: 1;
        min-width: 0;
    }

    .site-footer {
        padding: var(--space-6) var(--gutter);
        border-top: 1px solid var(--footer-border, var(--border));
        font: var(--font-small);
        color: var(--footer-color, var(--fg-3));
        text-align: center;

        p + p {
            margin-top: var(--space-1);
        }
    }
</style>
