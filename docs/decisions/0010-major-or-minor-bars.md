# 0010. Hand-written bars with one proof each for "major or minor?"

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

The exercise shows a signature and one bar of music, and asks whether the key is the major one or its
relative minor. In real music a single bar can be ambiguous: natural minor has the same notes as its relative
major, major keys borrow accidentals, and the descending melodic scale cancels its own. An exercise needs
exactly one right answer, and one that comes from reading the notes.

## Decision

- **Bars are written by hand, as scale degrees, and transposed.** A small set of patterns per style is enough,
  because the key, the clef and the style change every time. They sound like music and can be checked one by
  one.
- **One rule decides every bar** (raised seventh degree, then first and last note), and `evidenceOf` applies it
  to the notes alone, without knowing how the bar was made. Tests compare its answer with the intended key on
  every pattern, key and clef; the feedback and the coloured notes use the same function, so an explanation
  can never disagree with the check.
- **Major bars set traps.** Half of them have a passing accidental in the modes with raised degrees. Without
  them, seeing any accidental would be enough to answer "minor".
- **Natural minor is a mode of its own.** There the proof is the note the bar starts and ends on, a different
  skill. When it can come up, major bars without accidentals are always framed by their tonic.
- **The user names the whole key**, in two presses: tonic and mode. With only "major" and "minor", half of the
  answers would be right by luck and the first mistake would give the answer away, leaving no room for a rule.
- **`BarView` is a third staff in `notation/`**, next to `StaffView` and `KeySignatureView`. It draws a
  signature, beams and only the accidentals that are not in the signature.
- **`Accidental` includes the double sharp** (`2`), for minor keys with five or more sharps.

## Alternatives considered

- **Random notes from the scale** — endless variety, but most bars would prove nothing or be ambiguous, and
  filtering them needs the same rule without the musical shape.
- **Real melodies** — more convincing, but rarely decided by one bar, and each needs its own explanation.
- **Thirty buttons, one per key** — a single press, but they do not fit on a phone under a staff.
- **Extending `StaffView`** — it is about a current note and a cursor; this one is about a whole bar.

## Consequences

- With use the patterns may become familiar: add more to `BAR_PATTERNS`, the tests check them.
- The rule is a convention of the exercise. A longer excerpt would need harmony, not only these signs.
- The height of `BarView` is tuned to these patterns, to leave room for the answers: check it when adding
  notes further from the staff.
