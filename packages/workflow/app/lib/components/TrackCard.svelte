<script lang="ts">
    import { page } from '$app/state';
    import { MATH } from '$site';
    import type { NavSection } from '../nav';

    let { id, eyebrow, blurb }: { id: string; eyebrow?: string; blurb: string } = $props();
    // The math notes' card shows nothing in a site without them (`math: false`).
    const section = $derived.by(() => {
        const found = (page.data.nav as NavSection[]).find((s) => s.id == id);
        if (!found && (id != 'math' || MATH)) throw new Error(`No section '${id}' to show.`);
        return found;
    });
    // The first document to read: the first item, or its first child when it is a group.
    const first = $derived(section?.items[0]?.children?.[0] ?? section?.items[0]);
</script>

{#if section}
    <a class="card track-card" href={first && id != 'archive' ? first.href : section.href}>
        {#if eyebrow}<span class="eyebrow">{eyebrow}</span>{/if}
        <span class="card-title">{section.title}</span>
        <span class="card-body">{blurb}</span>
        {#if first && id != 'archive'}
            <span class="card-cta">Begin with “{first.title}” →</span>
        {:else if !first}
            <span class="card-cta muted">Nothing here yet.</span>
        {/if}
    </a>
{/if}
