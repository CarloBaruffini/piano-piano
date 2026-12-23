# Major or minor? ("Maggiore o minore?")

The user sees a clef, a key signature and one bar of music, and names its key: the major key of the
signature or its relative minor. The signature leaves two keys; the notes tell which one.

Address: `#/maggiore-minore`, from the home page.

Code: `src/core/exercises/majorOrMinor/` (rules), `src/features/majorOrMinor/` (screen),
`src/components/KeyNamePicker/` (answer), `src/notation/BarView.tsx` (staff). Results, statistics and
settings are shared with the other exercises about keys (`keyPractice` in `core/exercises/` and in
`features/`). Decision record: [0010](../decisions/0010-major-or-minor-bars.md).

## How a bar shows its key

One rule finds the key of every bar (`evidenceOf`):

1. The seventh degree of the minor key is raised (its leading note: D♯ with one sharp) and rises to the
   tonic → **minor**.
2. Otherwise, the first and the last note are both the minor tonic → **minor**; if not → **major**.

Bars are written by hand as steps of the scale (`BAR_PATTERNS`) and transposed to the key, in the octave
closest to the middle of the staff. Each one is a 4/4 of six eighths and a quarter.

| Style       | Key                     | What it has                                                                                  |
| ----------- | ----------------------- | -------------------------------------------------------------------------------------------- |
| `harmonic`  | Minor                   | The seventh degree raised                                                                    |
| `melodic`   | Minor                   | The sixth and seventh degrees raised, only ascending                                         |
| `chromatic` | Major                   | A trap: a passing accidental that is not the leading note of the minor (F♯ to G♮ in C major) |
| `open`      | Major                   | No accidentals, not framed by the tonic                                                      |
| `framed`    | Major, or natural minor | No accidentals, first and last note on the tonic. The same melodies serve both               |

Unit tests check these properties on every pattern, in every key and both clefs:

- the rule above gives the right key, from the signature and the notes alone;
- the same note is never both raised and natural in a bar, so the descending melodic scale is left out;
- major bars contain their fifth degree, which the relative minor would raise;
- no bar ends on the tonic of the relative key.

## Settings

| Setting             | UI label        | Values                                                              | Default       | Asks a new question? |
| ------------------- | --------------- | ------------------------------------------------------------------- | ------------- | -------------------- |
| `barMode`           | Modalità        | `accidentals` (Con alterazioni), `natural` (Senza), `mixed` (Miste) | `accidentals` | Yes                  |
| `maxBarAccidentals` | Alterazioni max | `3`, `5`, `7`                                                       | `3`           | Yes                  |
| `signatureClef`     | Chiave          | `treble` (Violino), `bass` (Basso), `both` (Entrambe)               | `both`        | Yes                  |
| `naming`            | Nomi            | `solfege` (Do Re Mi), `letter` (C D E)                              | `solfege`     | No                   |

`signatureClef` and `naming` are shared with the other exercises about keys.

| `barMode`     | Minor bars                      | Major bars                               |
| ------------- | ------------------------------- | ---------------------------------------- |
| `accidentals` | `harmonic`, `melodic`           | `framed` or `open`; half are `chromatic` |
| `natural`     | `framed`                        | `framed`                                 |
| `mixed`       | `framed`, `harmonic`, `melodic` | `framed`, `chromatic`                    |

Minor keys with five or more sharps need double sharps for their raised degrees.

## Answering

- The key is entered in two presses, in any order: its **tonic** (the eighteen tonics of the major and minor
  keys, in the same fixed grid as the other exercises) and its **mode**. It is checked as soon as both are
  there; until then the tonic or the mode can be changed.
- **Right:** the notes that prove the key turn green and the feedback names them. The next bar comes after
  1.2 s (3 s if there were mistakes).
- **First mistake:** the feedback gives a rule, without the answer.
- **Second mistake:** the feedback names the key and its proof, the right buttons are highlighted and the
  notes that prove it turn blue. The user still has to enter the key.
- Entering again a key already found wrong does nothing.

| First mistake                       | What the feedback says                                               |
| ----------------------------------- | -------------------------------------------------------------------- |
| The relative key                    | The signature is right: look for the raised seventh degree           |
| The relative key, in a `framed` bar | The signature is right: look at the first and last note              |
| A key with another signature        | How to find the major key from the signature, and its relative minor |

## Which bar comes next, statistics

The same as for [key signatures](key-signature.md#which-signature-comes-next), with these differences:

- major and minor are always equally likely, whatever the results: otherwise the weaker one would also be
  the better guess. The weights choose the signature within the mode;
- results are kept separately for the major and the minor bars of each signature, whatever the style;
- the fast time is 6 s, to read the bar and press twice;
- "automatic" takes 5 results instead of 3: once the signature is known, one answer in two is right by luck.

Results are persisted (`piano-piano:bar-progress`). "Azzera statistiche" clears all of them.
