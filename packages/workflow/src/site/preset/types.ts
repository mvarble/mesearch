import type { KatexMacros } from '@mvarble/mesearch-markdown/katex';

import type { Citation, Heading } from '@mvarble/mesearch-cms/runtime';

// The four kinds of document a documentation site holds. Pages tell the reader what the
// library *is*, in tracks; math notes are mathematics any number of documents
// lean on; an entry is the record of one piece of development, and its
// documents are what was written on the way (the mathematics, the
// implementation companion, the plan).
export type Kind = 'page' | 'math' | 'entry' | 'entry-document';

interface Common {
    kind: Kind;
    // `<track>/<slug>`, `math/<slug>`, `archive/<slug>` or
    // `archive/<slug>/<name>`: how documents refer to each other, and the
    // pathname.
    key: string;
    title: string;
    filename: string;
    // Plain text: the frontmatter's `summary`, or else the first paragraph.
    summary: string;
    created: Date;
    updated: Date;
    // What this document builds on, by key, as its frontmatter lists it.
    dependsOn: string[];
    readingMinutes: number;
    katexMacros: KatexMacros;
}

export interface SitePage extends Common {
    kind: 'page';
    track: string;
    slug: string;
    // The part of its track it belongs to, where the track has parts, and '' where it has none.
    part: string;
    // Its position within the part, or within the track where the track has no parts.
    order: number;
    // The entries whose `pages` name this one, by key: the development that
    // made the page say what it says. Newest first.
    entries: string[];
}

export interface SiteMath extends Common {
    kind: 'math';
    slug: string;
    // The part of the mathematics it belongs to, and its position within the part. Read part by
    // part and in order, the notes are one story, each resting only on the notes before it.
    part: string;
    order: number;
}

// Where an entry stands, read from its `workflow.json`.
export type EntryStatus = 'active' | 'done' | 'abandoned';

// An entry's stage record as the workflow tool writes it. Only what the site
// shows is typed; anything else in the file is carried along untouched.
export interface WorkflowRecord {
    kind: string;
    stage: string;
    started?: string;
    finished?: string;
    events: WorkflowEvent[];
    [key: string]: unknown;
}

export interface WorkflowEvent {
    date: string;
    action: string;
    stage?: string;
    reason?: string;
    commit?: string;
    // An amendment: what was changed, and the entry that changed it.
    document?: string;
    by?: string;
    [key: string]: unknown;
}

export interface SiteEntry extends Common {
    kind: 'entry';
    slug: string;
    status: EntryStatus;
    workflow?: WorkflowRecord;
    // Its documents, by key, in the order `documents` lists their names.
    documents: string[];
    // The pages it changed, by key.
    pages: string[];
    // Earlier entries whose story this one changes, and the later entries that
    // change this one's, by key.
    revises: string[];
    revisedBy: string[];
    // What it changed in entries that were done, to restate them so that they stand alone:
    // documents by key, an entry's `index` as `archive/<slug>/index`, statements as
    // `archive/<slug>/statements/<name>`. And the later entries that amended this one, by key.
    amends: string[];
    amendedBy: string[];
}

export interface SiteEntryDocument extends Common {
    kind: 'entry-document';
    // The entry it belongs to, by key, and its name there (`math`, `plan`).
    entry: string;
    name: string;
    // The later entries that amended it, by key.
    amendedBy: string[];
}

export type SiteDocument = SitePage | SiteMath | SiteEntry | SiteEntryDocument;

export type EdgeStyle = 'solid' | 'dashed';

export interface GraphEdge {
    // A solid edge points from what is needed to what needs it.
    from: string;
    to: string;
    style: EdgeStyle;
    via: 'depends_on' | 'link';
}

export interface Graph {
    // Math notes and entry documents, by key: the network the mathematics is
    // worked out in.
    nodes: string[];
    edges: GraphEdge[];
}

export interface SiteSnapshot {
    // The home page's prose, by filename.
    landing?: string;
    tracks: string[];
    // The parts of each track that has them, in reading order, by track.
    trackParts: Record<string, string[]>;
    // The parts of the mathematics, in reading order.
    parts: string[];
    documents: SiteDocument[];
    graph: Graph;
    // Each document's headings, by filename.
    headings: Record<string, Heading[]>;
    // What each page cites, by key, in label order.
    bibliography: Record<string, Citation[]>;
}

export type {
    Citation,
    CitationAuthor,
    Heading,
    OutlineEntry,
    StatementInjection,
} from '@mvarble/mesearch-cms/runtime';
