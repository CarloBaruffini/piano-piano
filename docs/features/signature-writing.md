# Writing key signatures ("Armatura di chiave")

The reverse of [key signatures](key-signature.md): the app names a key and the user writes all the
accidentals of its signature, in order.

Address: `#/armatura`, from the home page.

Code: `src/core/exercises/signatureWriting/` (rules), `src/features/signatureWriting/` (screen). Results,
statistics, settings and staff are shared with the key-signature exercise (`keyPractice` in `core/exercises/`
and in `features/`). Decision record: [0009](../decisions/0009-signature-writing.md).

## Settings

| Setting                 | UI label        | Values                                                  | Default   | Asks a new question? |
| ----------------------- | --------------- | ------------------------------------------------------- | --------- | -------------------- |
| `writingMode`           | Modalità        | `major` (Maggiori), `minor` (Minori), `both` (Entrambe) | `major`   | Yes                  |
| `maxWrittenAccidentals` | Alterazioni max | `3`, `5`, `7`                                           | `3`       | Yes                  |
| `signatureClef`         | Chiave          | `treble` (Violino), `bass` (Basso), `both` (Entrambe)   | `both`    | Yes                  |
| `naming`                | Nomi            | `solfege` (Do Re Mi), `letter` (C D E)                  | `solfege` | No                   |

`signatureClef` and `naming` are shared with the key-signature exercise. The clef does not change the
answer, only where the accidentals are drawn.

## Answering

- The fourteen buttons are the seven sharps and the seven flats, in the order of the notes and not in the
  order of a signature, which is what the user has to recall.
- A press adds the accidental at the end and draws it on the staff, on its usual line, even when it is
  wrong. A second press removes it. "Svuota" removes them all. At most seven can be entered.
- **"Conferma"** checks the signature. Nothing is said before, because the user also has to know when to
  stop. C major and A minor are answered by confirming an empty signature.
- **Right:** the next key comes after 0.8 s (1.8 s if there were mistakes).
- **First mistake:** the feedback names the first problem in the table below; what was written stays, to be
  corrected. Confirming again without changing anything does not count.
- **Second mistake:** the feedback gives the signature, only the right beginning of what was written is kept
  and the next accidental is highlighted. The user still has to enter it and confirm.

| Problem, in order of checking        | What the feedback says                                                       |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| Sharps and flats together            | A signature has only one kind                                                |
| Sharps for a key with flats, or v.v. | Which kind the key has                                                       |
| Wrong order                          | The first accidental out of place, and how sharps or flats follow each other |
| Wrong number                         | The rule to count them (below)                                               |

For a key without accidentals any accidental is a wrong number.

| Key           | Rule to count the accidentals                                     |
| ------------- | ----------------------------------------------------------------- |
| Major, sharps | The last sharp is a semitone below the tonic                      |
| Major, flats  | The second-to-last flat is the tonic; F major has to be memorised |
| C major       | It only uses the white keys                                       |
| Minor         | Start from the relative major, three semitones above              |

## Which key comes next, statistics

The same as for [key signatures](key-signature.md#which-signature-comes-next), with these differences:

- results are kept for each key, so D major and B minor are separate, but the same signature is never
  asked twice in a row, not even as the relative key;
- the fast time is 3 s plus 1 s per accidental, because longer signatures take more taps;
- tiles are labelled by tonic, because here the signature is the answer; with "Entrambe", major and minor
  keys are two separate lists.

Results are persisted (`piano-piano:writing-progress`). "Azzera statistiche" clears the keys shown.
