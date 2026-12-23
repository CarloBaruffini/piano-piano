# 0012. Play scales on a piano that starts from the tonic, over a staff that fills up

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

The scale exercise asks to play a scale from its name. It is the first one that is answered by playing and is
also about keys, so it needs both halves of the app: the note inputs of note reading, and the adaptive
repetition, statistics and settings of the exercises about keys. The piano on screen had a single octave from
C to B: every scale but C major would have to jump back to the left after B, which hides what a scale is, a
series of tones and semitones between neighbouring keys.

## Decision

- **The keys of `Piano` are MIDI numbers, in any range.** It used to know pitch classes only. In this exercise
  the range goes from the tonic to its octave; note reading keeps the octave from middle C.
- **Answers are still compared by pitch class**, as in note reading, because computer keyboards and real
  instruments play in any octave. `playedKey` picks the key that stands for a note: the closest to the note
  expected.
- **No key signature on the staff.** It would turn the exercise into reading. The accidentals of the scale are
  summed up at the end, when they connect it with its key.
- **The staff shows degrees and steps, and notes only once they are played**, like the pictures of the study
  notes. Notes have fixed places, so that nothing moves and the spacing does not betray an accidental to come.
- **Only the melodic scale is played downwards.** The others have the same notes both ways: asking for them
  twice would double the time of each question without practising anything new.
- **Eight notes on the staff at a time.** Fifteen do not fit on a phone: the melodic scale turns at the top.
- **`ScaleView` is a fourth staff in `notation/`**, next to `StaffView`, `KeySignatureView` and `BarView`.
- **What the exercises answered by playing share lives in `features/playing`**: computer keyboard and
  microphone, their switches, the hint about computer keys.

## Alternatives considered

- **A piano of two octaves from C** — one fixed layout for every scale, but 14 white keys are 24 px wide on a
  phone, too narrow to play.
- **Asking for the names of the notes** — simpler, but it trains spelling, not the keyboard, and cannot be
  done on a real piano.
- **Checking the scale only at the end**, as in signature writing — closer to an exam, but a mistake on the
  third degree makes the following distances wrong too, and the rule helps most where the mistake is.
- **Extending `StaffView`** — it spaces the notes it is given; this one has empty places and texts around.

## Consequences

- The extended keyboard of the roadmap can build on the range of `Piano`; the "exact octave" mode still needs
  its own rule to compare answers.
- The labels of the computer keys follow the notes and not their order on the piano: the scale of D starts
  from S and wraps around after J.
- With the microphone, a scale is judged on the notes, not on the fingering nor the rhythm.
