---
name: wf-publish
description: Bring {{project}}'s documentation pages up to date with what the active entry built or decided, and link the entry to them; the last stage of {{project}}'s development workflow. Use only when the user invokes /wf-publish.
disable-model-invocation: true
argument-hint: '[pages to start with, or what to change]'
---

# /wf-publish: the pages

The entry is built (or, for a decision, argued).
Now the pages that say what {{project}} _is_ must say it.
The archive discussed what might be; the pages tell what is.

## Before anything

Run `bin/wf status --expect publish`.
If it fails, stop and tell the user what it said.

Read `.agents/reference/mesearch/authoring.md` and `.agents/reference/authoring.md` once per session, the entry's documents, and the code it added, and `.agents/reference/stages/publish.md` if the project has it: which pages an entry of each kind changes, and what else the publish lists.
Read the pages that are affected (the tracks under `{{content}}/`, the landing page) before changing them.

## Writing

- **The pages.**
  Add or rewrite the pages that describe what now exists, quoting the real code with `{path:start..end}` fences, and linking the math notes for the mathematics where the project has them.
  A new page takes its place in its track's reading order: its `order`, and its `part` where the track has parts (`authoring.md`, under "Frontmatter").
  A choice a reader would wonder about gets a short `> [!DECISION]` linking the entry that made it.
- **Drop what is no longer true.**
  A page describes only what now is.
  What a revised entry built and this one replaced disappears from the pages; it stays in the archive.
- **The entry's `index.md`.**
  Replace its opening paragraph with what the entry did, for a reader of the archive, and list every page it changed under `pages`, with whatever else the project's publish lists.
  `wf approve` refuses a changed page that is not listed, and a listed one the branch did not change.
- **What it restates.**
  Only when the user asks for legacy entries to be brought into line: in each done entry named, rewrite every link out of it (to a math note, a page, a section, a later entry) as prose that says what its target said when the entry was approved, and list each file changed under `amends` in this entry's `index.md` (`workflow.md`, under "Restating a done entry").
  Change nothing else there: what it claimed, measured and weighed stays.
  Never restate an entry because a page or a note moved; entries do not link to them.

Build the site (`cd site && pnpm build`) and fix every warning and broken link.
The warnings of links out of entries done before the project took up standalone entries are the one exception: they wait until the user asks for those entries to be restated.
A link out of this entry is no exception.
Commit as you go.

When the pages are right, run `bin/wf check` and reply that `/wf-approve` finishes the entry, after which the branch is ready to merge.
Never approve yourself.
