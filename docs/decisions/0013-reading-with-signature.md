# 0013. Read with a key signature inside note reading, with accidentals decided in `core`

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

Note reading wrote every accidental next to its note, while in a score most of them are in the key signature,
and the written ones last until the bar line. Reading them needs three more things on the staff: a signature,
bars and natural signs.

## Decision

- **It is a setting of note reading, not another exercise.** What the user does is the same, and the clef, the
  ledger lines, the accidentals, the statistics and the best streak keep their meaning. Without a signature
  the exercise does not change.
- **`writeRound` in `core/` decides which accidentals are written**, from the pitches, the signature and the
  bars. The same pass knows which wrong key comes from which forgotten rule, for the feedback.
- **`StaffView` draws the signs it is given.** It gets the signature, the length of the bars and a `sign` for
  each note, apart from its pitch.
- **Two bars in each round**, on every screen: with one, no accidental would ever be cancelled.
- **On narrow screens the less used settings are folded** (`components/MoreSettings`, taken from the
  exercises about keys), so the staff and the piano fit on one screen.

## Alternatives considered

- **A separate exercise** — a shorter list of settings, but two screens that differ only in the staff.
- **VexFlow's `applyAccidentals`**, as in the bars of "Maggiore o minore?" — it draws the right signs, but the
  rules would stay out of the tests of `core/`, and the feedback would need them anyway.
- **Courtesy accidentals after a bar line** — common in printed scores, but they would give the answer to what
  this setting trains.

## Consequences

- Without a signature, an accidental is still valid for its note only, because there are no bars.
- The best streak is shared by rounds with and without a signature, as it already was by the other settings.
