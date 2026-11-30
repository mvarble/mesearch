<!--
    What a document imports to show a statement --- a theorem, a definition --- written as a
    document of its own, beside it:

        import Statement from './Statement.svelte';
        import * as whitening from './statements/whitening.md';

        <Statement {...whitening} />

    The content database numbers it along with the document's equations, and `[%full](statement:x)`
    refers to it as "Lemma 2".
-->
<script lang="ts">
    import type { Component } from 'svelte';
    import type { StatementInjection } from '@mvarble/mesearch-cms/runtime';

    let {
        default: Body,
        cms,
        noLabel = false,
    }: { default: Component; cms: StatementInjection; noLabel?: boolean } = $props();

    // Claims are set in italics, as in a textbook; definitions and remarks stay upright.
    const UPRIGHT = /^(definition|remark|example|notation|note|exercise|assumption|problem)s?$/i;
    const upright = $derived(UPRIGHT.test(cms.kind.trim()));
    const name = $derived(
        cms.kind
            .split(' ')
            .map((word) => word.slice(0, 1).toUpperCase() + word.slice(1))
            .join(' '),
    );
</script>

<div class="statement" class:upright id={cms.id ?? cms.slug}>
    {#if !noLabel}
        <span class="statement-heading"
            >{name}&nbsp;{cms.label}{#if cms.title}<span class="statement-title">({cms.title})</span
                >{/if}.</span
        >
    {/if}<Body />
</div>

<style>
    /*
     * Properties:
     *   --statement-rule          the rule beside a claim (--fg-accent, faded)
     *   --statement-rule-upright  the rule beside a definition, a remark or an example (--border-strong)
     */
    /* A theorem, a definition: its heading runs into its first line, and claims are set in italics. */
    .statement {
        margin: var(--space-6) 0;
        padding: 0.1em 0 0.1em var(--space-4);
        border-left: 2px solid
            var(--statement-rule, color-mix(in srgb, var(--fg-accent) 45%, transparent));
        font-style: italic;
        scroll-margin-top: 5rem;

        &.upright {
            border-left-color: var(--statement-rule-upright, var(--border-strong));
            font-style: normal;
        }

        :global(.math-tag) {
            font-style: normal;
        }

        > :global(:first-child:not(.statement-heading)) {
            margin-top: 0;
        }

        > :global(:last-child) {
            margin-bottom: 0;
        }

        .statement-heading + :global(p) {
            display: inline;
        }
    }

    .statement-heading {
        display: inline-block;
        margin-right: 0.3em;
        font-style: normal;
        font-weight: 650;
        color: var(--fg-1);
    }

    .statement-title {
        margin-left: 0.3em;
        font-weight: 400;
    }
</style>
