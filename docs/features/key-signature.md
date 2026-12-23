# Key signatures ("Tonalità")

The user sees a clef and a key signature and names the key, as fast as possible. The goal is to
recognise a key at a glance from the signature alone.

Address: `#/tonalita`, from the home page.

Code: `src/core/music/keySignature.ts` (theory), `src/core/exercises/keySignature/` (rules),
`src/features/keySignature/` (screen). What it shares with [signature writing](signature-writing.md),
[major or minor?](major-or-minor.md) and [scales](scales.md) is in `keyPractice`, both in `core/exercises/` and in `features/`. Decision record:
[0008](../decisions/0008-key-signature-practice.md).

## Modes

A signature belongs to a major key and to its relative minor, and cannot tell them apart. The mode
says which one to name, so every question has exactly one answer.

| `keyMode`  | UI label | The user names                          |
| ---------- | -------- | --------------------------------------- |
| `major`    | Maggiore | The major key                           |
| `relative` | Relative | The major key, then its relative minor  |
| `minor`    | Minore   | The minor key, without naming the major |

This is also the suggested order of study: "Relative" trains the step from major to minor, "Minore"
trains skipping it.

## Settings

| Setting                   | UI label        | Values                                                | Default   | Asks a new question? |
| ------------------------- | --------------- | ----------------------------------------------------- | --------- | -------------------- |
| `keyMode`                 | Modalità        | `major`, `relative`, `minor`                          | `major`   | Yes                  |
| `maxSignatureAccidentals` | Alterazioni max | `3`, `5`, `7`                                         | `3`       | Yes                  |
| `signatureClef`           | Chiave          | `treble` (Violino), `bass` (Basso), `both` (Entrambe) | `both`    | Yes                  |
| `naming`                  | Nomi            | `solfege` (Do Re Mi), `letter` (C D E)                | `solfege` | No                   |

`naming` is shared with note reading; the clef is not, but signature writing uses the same one. With `both`, each question picks one of the two
clefs at random. On screens narrower than 640 px everything but the mode is under "Altre impostazioni",
so that the signature and the keys fit on one screen.

## Answering

- The fifteen keys of the mode are always offered, whatever the range of signatures. They sit in a
  fixed grid: one column per note, sharps above the naturals, flats below. They are not in
  circle-of-fifths order, where counting accidentals would be enough to find the answer.
- **Right:** the key turns green and the next question comes after 0.8 s (1.8 s if there were mistakes).
- **First mistake:** the feedback gives the rule to find the key, without the answer.
- **Second mistake:** the feedback applies the rule to this signature and the right key is highlighted.
  The user still has to pick it.
- Picking again a key already marked wrong does nothing. In relative mode mistakes are counted per step.

| Signature         | Rule for the major key                                               |
| ----------------- | -------------------------------------------------------------------- |
| None              | C major                                                              |
| Sharps            | The last sharp is the leading note: the tonic is a semitone above it |
| One flat          | F major (B♭ is its fourth degree)                                    |
| Two or more flats | The second-to-last flat is the tonic                                 |

The relative minor is a minor third (three semitones) below the major.

## Which signature comes next

The last 5 results of each signature are kept, separately for each mode. A result is: right at the
first attempt or not, and the time from the question to the last right answer (capped at
five times the fast time below, so a break does not count). Signatures are drawn at random, never the same twice in a row, with this weight:

`1 + 5 × (share of mistakes) + min(2, max(0, average time ÷ fast time − 1))`

The fast time is 3 s per key to name, so 6 s in relative mode. A signature never answered weighs 4.

## Statistics

One tile per signature in range, labelled by its accidentals (`2♯`) and not by its key, which would be
the answer:

- **average time** of the recent results right at the first attempt (mistakes include reading time);
- **accuracy**: share of recent results right at the first attempt;
- **✓ automatic**: at least 3 results, all right at the first attempt, within the fast time on average.

Results are persisted (`piano-piano:key-progress`). "Azzera statistiche" clears those of the current mode.
