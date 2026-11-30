<script lang="ts">
    import { resolve } from '$app/paths';
    import { page } from '$app/state';
    import { Logo, SITE } from '$site';
    import type { NavSection } from '../nav';
    import Icon from './Icon.svelte';
    import ThemeToggle from './ThemeToggle.svelte';

    let {
        menuOpen = $bindable(false),
        showMenu = true,
    }: { menuOpen?: boolean; showMenu?: boolean } = $props();

    // Every section but "Start here", which the home page leads to.
    const sections = $derived((page.data.nav as NavSection[]).filter((s) => s.id != 'start'));
    const current = $derived(page.url.pathname);
</script>

<header class="topbar">
    {#if showMenu}
        <button
            class="icon-button menu-button"
            type="button"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menuOpen}
            aria-controls="sidebar"
            onclick={() => (menuOpen = !menuOpen)}
        >
            <Icon name={menuOpen ? 'close' : 'menu'} />
        </button>
    {/if}

    <a class="wordmark" href={resolve('/')}>
        <Logo variant="icon" />
        <span>{SITE.name}</span>
        <span class="version">v{SITE.version}</span>
    </a>

    <nav class="track-nav" aria-label="Sections">
        {#each sections as section (section.id)}
            <a
                href={section.href}
                aria-current={current.startsWith(section.href) ? 'page' : undefined}
                >{section.short}</a
            >
        {/each}
    </nav>

    <div class="topbar-actions">
        <a class="icon-button" href={SITE.repo} rel="external" aria-label="Source on GitHub">
            <Icon name="github" />
        </a>
        <ThemeToggle />
    </div>
</header>

<style>
    /*
     * Properties:
     *   --topbar-background   behind the bar (--bg-topbar)
     *   --topbar-border       the rule beneath it (--border)
     *   --topbar-link-current the section the reader is in (--fg-accent on --bg-accent-soft)
     */
    .topbar {
        position: sticky;
        top: 0;
        z-index: 30;
        display: flex;
        align-items: center;
        gap: var(--space-4);
        height: var(--topbar-height);
        padding: 0 var(--gutter);
        background: var(--topbar-background, var(--bg-topbar));
        backdrop-filter: blur(10px);
        border-bottom: 1px solid var(--topbar-border, var(--border));
    }

    .wordmark {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        color: var(--fg-1);
        font-weight: 700;
        font-size: 1.1rem;
        letter-spacing: -0.01em;

        &:hover {
            text-decoration: none;
        }

        .version {
            font: var(--font-tiny);
            color: var(--fg-3);
            padding: 0.1rem 0.4rem;
            border: 1px solid var(--border);
            border-radius: 999px;
        }
    }

    .track-nav {
        display: none;
        gap: var(--space-1);
        margin-left: var(--space-4);

        a {
            font: var(--font-small);
            font-weight: 500;
            color: var(--fg-3);
            padding: var(--space-1) var(--space-3);
            border-radius: var(--radius);

            &:hover {
                color: var(--fg-1);
                background: var(--bg-4);
                text-decoration: none;
            }

            &[aria-current='page'] {
                color: var(--topbar-link-current, var(--fg-accent));
                background: var(--bg-accent-soft);
            }
        }

        @media (min-width: 840px) {
            display: flex;
        }
    }

    .topbar-actions {
        display: flex;
        align-items: center;
        gap: var(--space-1);
        margin-left: auto;
    }

    /* The bar's own buttons, and the theme's toggle among its actions. */
    .icon-button,
    .topbar-actions > :global(.icon-button) {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2.25rem;
        height: 2.25rem;
        color: var(--fg-3);
        border-radius: var(--radius);

        &:hover {
            color: var(--fg-1);
            background: var(--bg-4);
            text-decoration: none;
        }
    }

    .menu-button {
        margin-left: calc(-1 * var(--space-2));

        @media (min-width: 840px) {
            display: none;
        }
    }
</style>
