# 0009. Check a written signature on confirmation, share the key-practice code

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

The reverse of the key-signature exercise asks for all the accidentals of a key, in order. It needs the same
adaptive repetition, statistics, settings and staff, but its answer is a sequence and not a single choice.

## Decision

- **Check only when the user confirms.** Knowing how many accidentals a key has is half of the answer.
  Checking each press, or accepting the signature as soon as it is complete, would give that number away.
- **It is an exercise of its own**, with its own card, range and results: recognising a signature and
  recalling it are different skills and progress at a different pace.
- **What the two exercises share lives in `keyPractice`**: `core/exercises/keyPractice` (results, weights,
  range and clef options) and `features/keyPractice` (results store, statistics, settings, staff). The
  exercises still do not import each other (ADR 0007).
- **A `KeySignature` subclass draws partial and wrong signatures.** VexFlow only knows complete signatures by
  the name of their key; `WrittenKeySignature` gives it any list of accidentals, each on its usual line.

## Alternatives considered

- **A fourth mode of the "Tonalità" exercise** — fewer cards, but the question, the answer and the settings
  would all change with the mode.
- **Placing accidentals on the staff** — closer to writing by hand, but it trains precision of tapping more
  than the order, and is hard on a phone.

## Consequences

- `WrittenKeySignature` relies on protected members of VexFlow's `KeySignature`: check it when upgrading.
- Response times are capped at five times the fast time of the question, instead of a fixed 15 s.
