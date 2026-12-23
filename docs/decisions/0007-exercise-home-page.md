# 0007. A home page and one route per exercise

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

The app had a single exercise, shown at `/`. A second one (key signatures) is coming and more are
planned, each with its own settings and statistics.

## Decision

- `/` is a **home page** with one card per exercise; each exercise has its own route and a link back.
  Addresses live in `src/features/navigation` (`PATHS`), used by the router, the cards and the links.
- An exercise is a folder in `core/exercises/` (rules) and one in `features/` (screen). Exercises do not
  import each other; what they share is a presentational component (`ExerciseLayout`, `FeedbackLine`,
  `Button`…) or a feature module (`settings`, `microphone`, `navigation`).
- Settings stay in one flat store, because some are shared (note names). Results are stored per exercise.

## Alternatives considered

- **Tabs on a single page** — quicker to switch, but less room for the exercise on a phone, and it does
  not scale past three or four exercises.
- **Opening the last exercise used** — one tap less, but new exercises would stay hidden. It can be
  added later.

## Consequences

- Note reading moves from `#/` to `#/lettura-note`; unknown addresses open the home page.
- Leaving an exercise unmounts it: its hooks must release what they hold (the microphone hook does).
