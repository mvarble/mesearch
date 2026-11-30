<script lang="ts">
    import { STAGES, STAGE_LABELS } from '$site';

    // The stages of an entry's kind, and how far it has come along them.
    let {
        kind,
        stage,
        approvals = {},
    }: {
        kind: string;
        stage: string;
        approvals?: Record<string, { stale?: boolean }>;
    } = $props();

    const stateOf = (name: string) => {
        if (name == stage) return 'current';
        if (stage == 'done') return 'approved';
        const approval = approvals[name];
        if (!approval) return 'ahead';
        return approval.stale ? 'reopened' : 'approved';
    };
</script>

<ol class="stage-rail" aria-label="Stages">
    {#each STAGES[kind] ?? [] as name (name)}
        <li class="stage-{stateOf(name)}" aria-current={name == stage ? 'step' : undefined}>
            {STAGE_LABELS[name] ?? name}
        </li>
    {/each}
</ol>

<style>
    /*
     * Properties:
     *   --stage-rail-current   the stage the entry is at (--callout-todo)
     *   --stage-rail-approved  behind a stage that is approved (--bg-3)
     */
    /* An entry's stages, in order, with the current one marked. */
    .stage-rail {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
        margin: var(--space-3) 0;
        padding: 0;
        list-style: none;

        li {
            padding: 0.15em 0.7em;
            border: 1px solid var(--border);
            border-radius: 999px;
            font: var(--font-small);
            color: var(--fg-4);
        }

        li + li::before {
            content: none;
        }

        .stage-approved {
            color: var(--fg-2);
            background: var(--stage-rail-approved, var(--bg-3));
        }

        .stage-approved::after {
            content: ' ✓';
        }

        .stage-current {
            border-color: var(--stage-rail-current, var(--callout-todo));
            color: var(--stage-rail-current, var(--callout-todo));
            font-weight: 600;
        }

        .stage-reopened {
            border-style: dashed;
            color: var(--fg-3);
        }
    }
</style>
