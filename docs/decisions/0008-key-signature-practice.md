# 0008. Practise key signatures without notes, repeating the weak ones

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

The user wants to recognise a key quickly by looking at the key signature. The first idea was to show a
bar of music and ask for its key among all the possible ones.

## Decision

- **Show only the clef and the signature.** Once the mode (major, minor or relative) is fixed, the
  signature alone determines the answer. Notes would only add something to read, or suggest guessing the
  key from the first note.
- **Repeat what is weak.** Questions are weighted by the last five results of each signature: mistakes
  weigh most, then signatures never seen, then slow answers. The results are persisted, so practice
  resumes where it stopped.
- **Give the rule before the answer.** The first mistake shows how to work the key out; only the second
  shows the key.

## Alternatives considered

- **A bar of music with the signature** — better suited to a separate "major or minor?" exercise, where
  notes matter: the raised seventh degree tells the relative minor from the major. It is in the roadmap.
- **Uniformly random signatures** — simpler, but most of the time goes to keys already known.
- **A spaced-repetition schedule (Leitner, SM-2)** — made for hundreds of cards reviewed over days; here
  there are at most fifteen, all practised in one sitting.
- **Answering on the piano keyboard** — F♯ and G♭ are the same key on the piano but different signatures.

## Consequences

- The thresholds (3 s per key, five results) are constants in `core/exercises/keySignature/progress.ts`
  and may need tuning with use.
- The response time includes finding the key in the grid, so the grid must stay fixed.
