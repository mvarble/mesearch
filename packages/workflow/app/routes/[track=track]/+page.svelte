<script lang="ts">
    import PageList from '../../lib/components/PageList.svelte';
    import { SITE } from '$site';

    let { data } = $props();
</script>

<svelte:head>
    <title>{data.track.title} · {SITE.name}</title>
    <meta property="og:title" content="{data.track.title} · {SITE.name}" />
    <meta name="description" content={data.track.blurb} />
    <meta property="og:description" content={data.track.blurb} />
</svelte:head>

<!-- The same frame as a documentation page, so the two line up. -->
<div class="doc-layout">
    <article class="doc track-index">
        <header class="doc-header">
            <h1>{data.track.title}</h1>
            <p class="lede">{data.track.blurb}</p>
        </header>
        {#if data.parts.length}
            <!-- The pages in the order they are read: part by part, numbered through. -->
            {#each data.parts as part (part.id)}
                <section class="track-part" aria-labelledby={part.id}>
                    <h2 id={part.id}>{part.title}</h2>
                    <p class="part-blurb">{part.blurb}</p>
                    <PageList
                        links={part.pages}
                        numbered
                        start={part.start}
                        empty="No pages in this part yet."
                    />
                </section>
            {/each}
        {:else}
            <PageList links={data.pages} numbered empty="Nothing in this track yet." />
        {/if}
    </article>
</div>

<style>
    .track-part {
        margin-top: var(--space-8);

        h2 {
            margin-bottom: var(--space-2);
        }

        .part-blurb {
            margin-bottom: var(--space-4);
            color: var(--fg-3);
        }
    }
</style>
