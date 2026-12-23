# Study notes ("Appunti")

The user reads the theory of the lessons, one topic at a time, and moves between a topic and the exercises
that train it.

Address: `#/appunti`, the first card of the home page.

Code: `src/core/notes/` (headings and addresses), `src/features/notes/` (screens),
`src/features/topicLinks/` (links to and from the exercises), `src/components/ZoomableImage/` (pictures).
Decision record: [0011](../decisions/0011-study-notes.md).

## Updating the notes

`content/appunti/` is a copy of another document. **Do not edit it here**: the next update would overwrite the
change. After a lesson, replace it with the new export, then run the tests:

```bash
rsync -a --delete "../lezioni piano/appunti/" content/appunti/
pnpm test
```

| Failing test                                               | What to do                                                    |
| ---------------------------------------------------------- | ------------------------------------------------------------- |
| "… is a heading of the notes, only once" (`links.test.ts`) | Update the title in `src/features/topicLinks/links.ts`        |
| "come with every picture they show" (`content.test.ts`)    | Export the notes again: a picture is missing from `immagini/` |

The end-to-end tests (`e2e/notes.spec.ts`) also open some topics by title.

## Screens

| Address                    | What it shows                                                               |
| -------------------------- | --------------------------------------------------------------------------- |
| `#/appunti`                | The index: every topic (`##`) with its sections (`###`)                     |
| `#/appunti/le-alterazioni` | A topic with all its sections, and links to the previous and the next topic |
| `#/appunti/il-setticlavio` | The topic that contains the section, scrolled to it                         |
| Any other `#/appunti/…`    | The index                                                                   |

The address of a heading is its title in lower case, without accents, with hyphens instead of anything that
is not a letter or a digit. A repeated title gets a number (`esempi-2`).

## Text, tables and pictures

- Markdown with GitHub tables. Text before the first topic, if any, is shown above the index.
- **Tables** scroll sideways in their own box when they do not fit. On a phone the first column stays in sight
  and the right edge is shaded until the last column is reached. Accidentals alone in a cell are larger.
- **Pictures** fit the width of the page. Pressing one opens it on the whole screen: on a phone at half its
  size in pixels, scrolling in both directions; on a larger screen, as large as it fits. They are drawn on light
  paper in both themes, like the staves.
- Everything works offline after the first visit, pictures included.

## Links with the exercises

They are written in `src/features/topicLinks/links.ts`. An exercise lists its topics at the bottom of the page
("Ripassa negli appunti"); a topic or section lists its exercises after its text ("Esercitati").

| Exercise           | Topics                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Lettura delle note | Le chiavi musicali; Il grande pentagramma; Le alterazioni                                                                |
| Suona la scala     | Toni e semitoni; Le scale maggiori; La scala minore naturale; La scala minore armonica e la scala minore melodica        |
| Tonalità           | Tonalità e armatura di chiave; Tonalità maggiori e relative minori                                                       |
| Armatura di chiave | Tonalità e armatura di chiave; La quinta giusta e il circolo delle quinte; Il circolo delle quinte delle tonalità minori |
| Maggiore o minore? | La scala minore armonica e la scala minore melodica; Tonalità maggiori e relative minori                                 |
