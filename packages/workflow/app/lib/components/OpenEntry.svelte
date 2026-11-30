<script lang="ts">
    import type { OpenEntryData } from '../server/open';
    import { KIND_LABELS, STAGE_COMMANDS } from '$site';
    import StageRail from './StageRail.svelte';

    let { entry }: { entry: OpenEntryData } = $props();
</script>

<article class="open-entry">
    <header>
        <a href={entry.link.href}>{entry.link.title}</a>
        <span class="chip">{KIND_LABELS[entry.kind] ?? entry.kind}</span>
    </header>
    <StageRail kind={entry.kind} stage={entry.stage} approvals={entry.approvals} />
    {#if entry.questions.length}
        <p class="open-count">
            {entry.questions.length == 1
                ? '1 open question keeps'
                : `${entry.questions.length} open questions keep`} this stage from being approved:
        </p>
        <ol class="open-questions">
            {#each entry.questions as question, i (i)}
                <li><a href={question.href}>{question.title}</a></li>
            {/each}
        </ol>
        <p class="muted">
            Answer in the conversation with <code>{STAGE_COMMANDS[entry.stage]}</code>.
        </p>
    {:else}
        <p class="muted">
            Nothing is open. Keep working with <code>{STAGE_COMMANDS[entry.stage]}</code>, or give
            <code>/wf-approve</code> to move on.
        </p>
    {/if}
</article>

<style>
    /*
     * Properties:
     *   --open-entry-background  behind it (--bg-2)
     *   --open-entry-border      around it (--border)
     */
    /* An entry in progress, on the home page. */
    .open-entry {
        margin-bottom: var(--space-4);
        padding: var(--space-4);
        border: 1px solid var(--open-entry-border, var(--border));
        border-radius: var(--radius-lg);
        background: var(--open-entry-background, var(--bg-2));

        header {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: var(--space-3);
            font: var(--font-h3);
        }

        .open-count {
            margin: var(--space-3) 0 var(--space-2);
            color: var(--fg-2);
        }

        .open-questions {
            margin: 0 0 var(--space-3);
            padding-left: 1.4em;
        }

        p:last-child {
            margin-bottom: 0;
        }
    }
</style>
