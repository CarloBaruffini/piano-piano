# Play the scale ("Suona la scala")

The app names a scale and the user plays it note by note, from the tonic to its octave, on the piano on
screen, with the computer keyboard or on a real instrument through the microphone
([microphone-input.md](microphone-input.md)). The notes appear on the staff as they are played.

Address: `#/scale`, from the home page. Leaving the page releases the microphone.

Code: `src/core/music/scale.ts` (theory), `src/core/exercises/scales/` (rules), `src/features/scales/`
(screen), `src/notation/ScaleView.tsx` (staff). Results, statistics and settings are shared with the
exercises about keys (`keyPractice` in `core/exercises/` and in `features/`); the devices that play notes are
shared with [note reading](note-reading.md) (`src/features/playing/`). Decision record:
[0012](../decisions/0012-scale-playing.md).

## Scales

| `type`     | Name shown         | Steps                    | Compared with the key signature                                   |
| ---------- | ------------------ | ------------------------ | ----------------------------------------------------------------- |
| `major`    | Re maggiore        | T T S T T T S            | The same notes                                                    |
| `natural`  | Si minore naturale | T S T T S T T            | The same notes                                                    |
| `harmonic` | Si minore armonica | T S T T S 1½ S           | Seventh degree raised                                             |
| `melodic`  | Si minore melodica | T S T T T T S, then down | Sixth and seventh raised going up, as in the signature going down |

The melodic scale is played up and down, 15 notes without repeating the top one, because it changes on the
way down. The others only go up: 8 notes.

The scale is written in the octave closest to the middle of the staff, at most one ledger line away.

## Settings

| Setting               | UI label        | Values                                                                                                   | Default   | Asks a new scale? |
| --------------------- | --------------- | -------------------------------------------------------------------------------------------------------- | --------- | ----------------- |
| `scaleMode`           | Modalità        | `major` (Maggiori), `natural` (Naturali), `harmonic` (Armoniche), `melodic` (Melodiche), `mixed` (Tutte) | `major`   | Yes               |
| `maxScaleAccidentals` | Alterazioni max | `3`, `5`, `7`: accidentals in the key signature                                                          | `3`       | Yes               |
| `signatureClef`       | Chiave          | `treble` (Violino), `bass` (Basso), `both` (Entrambe)                                                    | `both`    | Yes               |
| `naming`              | Nomi            | `solfege` (Do Re Mi), `letter` (C D E)                                                                   | `solfege` | No                |
| `showKeyNames`        | Nomi sui tasti  | on / off                                                                                                 | on        | No                |
| `sound`               | Suono           | on / off                                                                                                 | on        | No                |
| `microphone`          | Microfono       | on / off                                                                                                 | off       | No                |

`signatureClef` is shared with the exercises about keys, the last three with note reading. On screens
narrower than 640 px everything but the mode is under "Altre impostazioni". Minor scales with five or more
sharps in the signature need double sharps for their raised degrees.

## The staff

- It has eight places. The degree (I–VIII) is always written under each one; the note appears when it is
  played right, green, or red if it had mistakes. A band marks the place of the note to play.
- The distance from the previous note (T, S, 1½) is written over the staff once the note is played, and also
  after a first mistake on it.
- **There is no key signature:** it would give the notes away. Each accidental is written before its note.
- The natural sign is written on degrees that the scale changes: when a flat is raised (B♮ in C harmonic
  minor) and when a raised degree goes back to natural (G♮ coming down in A melodic minor).
- At the top of the melodic scale the staff turns to the way down, starting from the top note already played.

## The piano

The piano on screen starts from the tonic and ends on its octave, with a white key more on each side when the
tonic is a black one. A scale is then played from left to right, without jumping back after B, and tones and
semitones can be seen as distances between keys.

The computer keyboard keeps its usual keys (A = C). Notes from any device are taken by pitch class; each one
sounds and lights up on the key closest to the note to play, so the scale always sounds as it is written.

## Answering

- **Right:** the note appears and the feedback names its degree (`✓ III grado: Fa♯`).
- **First mistake on a note:** the distance from the previous one, and what the form of the scale changes on
  that degree, without the note. On the first note: the scale starts from the note that names it.
- **Second mistake:** the feedback names the note and its key pulses. The user still has to play it.
- Playing the last right note again is ignored: a scale never repeats a note, so it is a double press or
  someone who goes back a step.
- **At the end** the feedback lists the accidentals of the signature and the raised degrees, to connect the
  scale with its key. The next scale comes after 1.8 s (3.5 s if there were mistakes); what is played in the
  meantime does not count.

## Which scale comes next, statistics

The same as for [key signatures](key-signature.md#which-signature-comes-next), with these differences:

- a result is a whole scale: right at the first attempt means no mistakes on any note;
- results are kept for each scale of each type, but the same signature is never asked twice in a row, not
  even as another type;
- the fast time is 3 s plus 1 s per note: 11 s, or 18 s for the melodic scale;
- tiles are labelled by tonic; with "Tutte" there is a list for each type.

Results are persisted (`piano-piano:scale-progress`). "Azzera statistiche" clears the scales shown.
