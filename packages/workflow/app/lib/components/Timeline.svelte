<script lang="ts">
    import type { WorkflowEvent } from '../documents';

    // An entry's stage record, as `bin/wf` wrote it: when each stage was approved, and when and
    // why the entry went back to an earlier one.
    let { events }: { events: WorkflowEvent[] } = $props();

    const VERBS: Record<string, string> = {
        start: 'Started at',
        approve: 'Approved',
        reopen: 'Reopened',
        abandon: 'Set aside at',
        resume: 'Taken up again at',
        amend: 'Amended',
    };
</script>

<ol class="timeline">
    {#each events as event, i (i)}
        <li class="event-{event.action}">
            <time datetime={event.date}>{event.date}</time>
            <span class="what"
                >{VERBS[event.action] ?? event.action}
                <b>{event.action == 'amend' ? (event.document ?? event.stage) : event.stage}</b>
                {#if event.action == 'amend' && event.by}by {event.by}{/if}</span
            >
            {#if event.commit}<code class="commit">{event.commit}</code>{/if}
            {#if event.reason}<span class="reason">{event.reason}</span>{/if}
        </li>
    {/each}
</ol>

<style>
    /*
     * Properties:
     *   --timeline-line     the line the events hang from (--border)
     *   --timeline-event    an event's mark (--fg-accent)
     *   --timeline-setback  the mark of a reopening or an abandonment (--callout-todo)
     */
    .timeline {
        list-style: none;
        padding: 0;
        margin: 0;
        border-left: 2px solid var(--timeline-line, var(--border));

        li {
            position: relative;
            display: flex;
            flex-wrap: wrap;
            gap: var(--space-2);
            padding: var(--space-1) 0 var(--space-2) var(--space-4);
            font: var(--font-small);
            color: var(--fg-2);

            &::before {
                content: '';
                position: absolute;
                left: calc(-0.3rem - 1px);
                top: 0.55rem;
                width: 0.6rem;
                height: 0.6rem;
                border-radius: 50%;
                background: var(--bg-1);
                border: 2px solid var(--timeline-event, var(--fg-accent));
            }
        }

        .event-reopen::before,
        .event-abandon::before {
            border-color: var(--timeline-setback, var(--callout-todo));
        }

        time {
            color: var(--fg-3);
            font-variant-numeric: tabular-nums;
        }

        .commit {
            font-size: var(--font-size-tiny);
        }

        .reason {
            flex-basis: 100%;
            color: var(--fg-3);
        }
    }
</style>
