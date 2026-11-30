<script lang="ts">
    import type { Snippet } from 'svelte';

    // A proof, ending in ∎.
    let { children, title = 'Proof' }: { children: Snippet; title?: string } = $props();
</script>

<div class="proof">
    <span class="proof-heading">{title}.</span>
    {@render children()}
    <span class="qed" aria-label="End of proof">∎</span>
</div>

<style>
    /*
     * Properties:
     *   --proof-qed  the mark that ends it (--fg-3)
     */
    .proof {
        margin: var(--space-4) 0;

        .proof-heading {
            margin-right: 0.3em;
            font-style: italic;
            font-weight: 600;
        }

        .proof-heading + :global(p) {
            display: inline;
        }

        .qed {
            display: block;
            text-align: right;
            color: var(--proof-qed, var(--fg-3));
        }
    }
</style>
