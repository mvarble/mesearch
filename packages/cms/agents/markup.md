# Mathematics, statements and citations

How mathematics is written and its equations laid out, and how numbered equations, statements and proofs, and citations are written, in any site whose content goes through `@mvarble/mesearch-cms`: mesearch's notes sites and the documentation sites of `@mvarble/mesearch-workflow` alike.

This file belongs to `@mvarble/mesearch-cms` and is replaced with the current version whenever the site's tool brings its agent files up to date, so it is never edited in a project.
Three things differ from site to site, and the site's own conventions say what they are: where the site-wide KaTeX macros are defined, how another document is named in a reference (its _key_), and where the `Statement` and `Proof` components are imported from.
Where the site's conventions or its `AGENTS.md` say anything else differently, they take precedence over this file.

## Mathematics

Inline math uses single dollar signs, as in `$x + y$`.
A displayed equation opens with `$$` alone at the beginning of a line, has its body indented by one tab (several lines are allowed), and closes with `$$` alone on its own line:

$$
	f(x) = f(0) + \int_0^x f'(y) {\rm d}y
$$

$$
	\begin{aligned}
		f(x) &= x^2 \\
		g(x) &= x - 1
	\end{aligned}
$$

Never write a displayed equation on the same line as its delimiters, as in `$$f(x) = 0$$`, and never use `\[ ... \]` for displayed math, as in `\[ p(x) = 0 \]`.

In a `.md` file, write a star in inline math as `\ast` (`$q^\ast$`), never `*`: Prettier does not read math, pairs two asterisks of a paragraph as emphasis, and rewrites them.

Shorthand macros such as `\bbR` ($\mathbb{R}$), `\calF` ($\mathcal{F}$), `\bfx` (bold $x$) and `\defeq` are always available, along with any the site defines.
Notation used throughout one document belongs in its frontmatter as `katex_macros`, with single quotes around keys and values:

```yaml
katex_macros:
    '\NIM': '\mathrm{NIM}'
```

A document's macros are added to the site's for that document only, and win over them.

## Numbered equations

A displayed equation that the text refers back to gets a number with `@tag(slug)` at the end of its last line:

$$
	\mu\Big(\bigcup_n A_n\Big) = \sum_n \mu(A_n). @tag(additivity)
$$

Refer to it as `[](eq:additivity)`, which renders as its number, as in "(2)".
From another document, put that document's key before the equation's slug: `[](eq:<key>/<equation-slug>)`.
A tag after `\end{aligned}` or `\end{gathered}` numbers the whole block.
Number only the equations that are referred to.

## Laying out equations

Lay equations out so that they read the way the argument runs:

- **Chains are displayed.**
  A chain of equations, `a = b = c`, never goes inline, least of all one with stacked vectors.
  An equation between stacked vectors is displayed even when it is a single equality.
  A lone short equation, such as $w^\top x = \lvert x \rvert^2 - \alpha x_1$, may stay in the sentence.
- **A short chain takes one line.**
  If the reader can take it in at once, it goes on one line.
  Several such chains in a row go in one `gathered` block, a chain to a row.
  Give a chain one relation per row, in `aligned`, only when it is a derivation to follow step by step or too wide for one line.
- **Align on the last relation of the first row.**
  When the first row holds several relations, the `&` goes before the last of them, so that the next row continues from it:

  ```
  $$
  	\begin{aligned}
  		a = b + c + d &= f + g \\
  		&= h + i .
  	\end{aligned}
  $$
  ```

  Never put it before the first, as in `a &= b + c + d = f + g`.

- **Prose separates equations that do not continue each other.**
  Write the first in a display, then "and" or "where", then the second, rather than aligning them together or setting them side by side with `\qquad`.
  There are two exceptions.
  Short definitions that fit side by side, such as a small example's $A$ and $b$, may share a display with `\qquad` between them.
  A parallel pair that shares one `@tag` goes in a `gathered` block.
  A tag after `\end{aligned}` or `\end{gathered}` numbers the whole block.
- **Commas stack blocks.**
  The tuple $(v, u)$ is the column vector with $v$ above $u$; never write it with semicolons.
  Say so where a document first uses one.
  Write a row by juxtaposition, as in $[A \;\, b]$.
  Matrices and displayed vectors use `bmatrix`.

## Statements and proofs

A definition, theorem, lemma, proposition, corollary, remark or example that the text states formally and refers back to is a **statement**: a short document of its own in a `statements/` folder beside the document that shows it, such as `statements/heine-borel.md`.

```yaml
---
type: statement
kind: theorem # lemma, proposition, corollary, definition, remark, example, ...
title: Heine–Borel # optional: a name of its own
slug: heine-borel # optional: the filename without its extension
---
```

The body is the statement alone, in the same markdown as any document, with no heading and no proof.
The document must be `.svx` to show it.
It imports the statement and shows it where it belongs, and puts its proof, if it gives one, directly after it.
The components are imported from wherever the site's conventions say; a mesearch notes site, as here, takes them from `@mvarble/mesearch`:

```svelte
<script>
	import Statement from '@mvarble/mesearch/Statement.svelte';
	import Proof from '@mvarble/mesearch/Proof.svelte';
	import * as heineBorel from './statements/heine-borel.md';
</script>

<Statement {...heineBorel} />

<Proof>Take an open cover of $[a, b]$ ...</Proof>
```

- The `<script>` block goes directly after the frontmatter, with one import per statement shown.
- Leave a blank line after `<Proof>` and before `</Proof>`, so that what is between them is read as markdown.
- Statements and equations share one count within a document: Theorem 1, equation (2), Lemma 3.
- Refer to a statement as `[%full](statement:heine-borel)`, which renders as "Theorem 1".
  `%kind` and `%label` give "Theorem" and "1" alone, as in `[%kind %label (Heine–Borel)](statement:heine-borel)`.
  From another document, write `statement:<key>/<statement-slug>`.
- Claims (theorems, lemmas, propositions, corollaries) are set in italics, and definitions, remarks and examples are not.
  Never italicise or bold a statement's text yourself, and never write "Theorem 1." by hand.
- Use statements for what the exposition genuinely states and returns to.
  An idea explained in flowing prose does not need to become a definition, and a document should not read as a list of statements.

## Citations

Bibliography entries go in BibTeX files anywhere under the content directory, usually `references.bib` at its top.
Keys are shared across the site, so check whether an entry already exists before adding one, and name new keys `<surname><year>`, as `folland1999`.
Give each entry its `author`, `title`, `year`, and whichever of `journal`, `volume`, `number`, `pages`, `publisher`, `edition` and `doi` apply.

```bibtex
@book{folland1999,
    author = {Folland, Gerald B.},
    title = {Real Analysis: Modern Techniques and Their Applications},
    edition = {Second},
    publisher = {Wiley},
    year = {1999},
}
```

- `[](cite:folland1999)` cites an entry as `[Foll99]`, and `[Theorem 1.8](cite:folland1999)` as `[Foll99, Theorem 1.8]`.
  Point at the exact theorem, section or page whenever possible.
- A citation brings its own brackets, so never wrap it in parentheses: "a smooth local frame [Chapter 8](cite:lee2013)", not "([Chapter 8](cite:lee2013))".
- Each document ends with a list of exactly what it cites, and each citation jumps to its entry there.
  Cite in the sentence that relies on the source; never write a reference list or a "Further reading" section of your own.
- Cite only sources you are certain of, with their real titles, authors, years and DOIs.
  Never invent or guess a reference: leave the citation out rather than risk a wrong one.
- A file or an address a document is about is linked, not cited.
  A published work it is about, such as a textbook or a paper, is cited.
