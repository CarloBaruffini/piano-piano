# 0011. Study notes rendered from an external Markdown document

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

The exercises train the theory of the lessons, which is written in a separate document: a Markdown file with
tables and pictures, exported again after every lesson. We want to read it in the app, offline and on a
phone, and to move between a topic and its exercises. The file must stay as it is exported, or each update
would mean redoing changes by hand.

## Decision

- **The export is copied as it is** to `content/appunti/`, outside `src/`, and never edited. Prettier skips
  it. Everything the app needs is derived from it: the index and the addresses come from its headings.
- **One page per topic (`##`)**, at `#/appunti/<slug>`. Sections (`###`) have an address of the same form,
  which opens their topic and scrolls to them. In-page anchors (`#title`) cannot be used, because the hash is
  the route ([0005](0005-github-pages-hosting.md)).
- **`core/notes/` splits the document** into topics and sections, with their slugs. It knows headings and
  nothing else about Markdown, so it needs no library.
- **`react-markdown` with `remark-gfm` renders the text.** It creates React elements, so tables and pictures
  are our components and no HTML is injected. It is loaded with the notes, in a chunk of its own.
- **Links between topics and exercises are in `features/topicLinks/links.ts`**, by title. Exercises import
  this module, not the notes, so they do not load the renderer. A test compares the titles with the document.
- **Pictures keep their white background** and are multiplied by the paper colour, in both themes, like the
  staves. They fit the page and open on the whole screen at reading size.
- **`<ScrollRestoration>` wraps every screen**: pages are now long enough to need it.

## Alternatives considered

- **A single page with all the notes** — the browser can search it, but it is very long on a phone.
- **`marked`** — smaller, but it returns HTML strings: pictures and tables would need code outside React.
- **Converting the Markdown at build time** — no renderer to download, but it takes a custom Vite plugin. The
  chunk is about 60 kB compressed and is precached, so it is not worth it for now.
- **Inverting the pictures in dark mode** — it would change their colours, which carry meaning.
- **Links written in the notes** — they would be lost at every update.

## Consequences

- When a heading is renamed, its address changes and old links open the index. If an exercise pointed to it,
  the test fails until `links.ts` is updated.
- The service worker precaches the pictures: 1.6 MB more on the first visit, about twice as much as before.
- The repository and the site are public, and so are the notes: nothing private may be written in them.
