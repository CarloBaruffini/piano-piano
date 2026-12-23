# Architecture

Piano Piano is a static single-page app (React + TypeScript + Vite) installed as a PWA.
There is no backend: everything runs in the browser, and preferences are stored in
`localStorage`. The decisions behind this shape are recorded in [decisions/](decisions/).

## Layers

```
content/
  appunti/      Study notes and their pictures, copied from another document: never edited here
src/
  core/         Pure TypeScript: music theory and exercise rules. No React, DOM, audio or VexFlow.
    music/        Pitch, pitch classes, MIDI, clefs and staff ranges, key signatures, scales, note
                  naming (solfège / letters)
    exercises/    One folder per exercise type (generator, session reducer, statistics), plus
                  keyPractice/: results, weights and options shared by the exercises about keys
    notes/        Topics, sections and addresses of the study notes, from their headings
    random.ts     Injectable random source (seedable in tests)
  audio/        Web Audio: AudioEngine (one shared AudioContext), the synthesized piano voice and
                the microphone capture
  input/        Note input devices. Each implements NoteInputSource and emits NoteInputEvent
    microphone/   Pitch detection (pitchy) and the note tracker that turns frames into notes
  notation/     VexFlow adapter with <StaffView> (notes), <KeySignatureView>, <BarView> (signature
                and notes) and <ScaleView> (a scale while it is played). The only place that imports
                vexflow
  components/   Presentational UI: ExerciseLayout, FeedbackLine, MoreSettings, Piano, KeyPicker,
                KeyNamePicker, ZoomableImage…
  features/     Screens and their hooks; wire core + input + audio + notation + stores together
    home/         The home page: a card for the notes, then one per exercise
    keyPractice/  Results store, statistics, settings, feedback and rules shared by the exercises
                  about keys
    keySignature/ The key-signature exercise page
    majorOrMinor/ The "major or minor?" exercise page
    microphone/   useMicrophoneInput hook and status panel, reusable by any exercise
    navigation/   Address of each screen
    noteReading/  The note-reading exercise page
    notes/        The index of the study notes and the page of a topic
    playing/      Computer keyboard and microphone of the exercises answered by playing, and their
                  switches
    scales/       The scale exercise page
    settings/     Persisted user settings (Zustand store)
    signatureWriting/  The signature-writing exercise page
    storage/      Moves saved data when a `localStorage` key is renamed
    topicLinks/   Which topics of the notes go with each exercise, and the links both ways
  i18n/         UI strings (Italian), kept out of components
  app/          Router, providers and top-level layout
  styles/       Design tokens (light and dark) and global CSS
```

Allowed import direction (enforced by `no-restricted-imports` in `eslint.config.js`):

```mermaid
flowchart RL
  app --> features
  features --> components
  features --> notation
  features --> audio
  features --> input
  features --> core
  components --> core
  notation --> core
  audio --> core
  input --> core
```

Cross-module imports use the `@/` alias (`@/core/music`); relative imports are only used
inside a module folder. Each module exposes its public API through an `index.ts`.

## Screens

| Address             | Screen                                                                             |
| ------------------- | ---------------------------------------------------------------------------------- |
| `#/`                | Home page: open the notes or choose an exercise                                    |
| `#/appunti`         | Index of the study notes ([features/notes.md](features/notes.md))                  |
| `#/appunti/<slug>`  | A topic of the notes, or one of its sections                                       |
| `#/lettura-note`    | Note reading ([features/note-reading.md](features/note-reading.md))                |
| `#/scale`           | Play the scale ([features/scales.md](features/scales.md))                          |
| `#/tonalita`        | Key signatures ([features/key-signature.md](features/key-signature.md))            |
| `#/armatura`        | Signature writing ([features/signature-writing.md](features/signature-writing.md)) |
| `#/maggiore-minore` | Major or minor? ([features/major-or-minor.md](features/major-or-minor.md))         |

## Data flow of an exercise

Note reading, as an example. The exercises about keys have the same shape with buttons as their input
and no audio; their hooks also record each result, which weighs on the choice of the next question. The
scale exercise does both.

```mermaid
sequenceDiagram
  participant Device as Input (screen piano, computer keyboard, …)
  participant Hook as useNoteReadingSession (features)
  participant Core as session reducer (core)
  participant Audio as AudioEngine (audio)
  participant Staff as StaffView (notation)

  Device->>Hook: NoteInputEvent { midi, source, time }
  Hook->>Audio: playNote(midi in the target's octave)
  Hook->>Core: dispatch({ type: 'answer', midi, at })
  Core-->>Hook: new SessionState (+ lastEvent)
  Hook->>Staff: notes with display state (done / missed / current / pending)
  Hook-->>Hook: round complete → after a pause dispatch({ type: 'startRound', … })
```

Key points:

- **Core rules are pure.** The reducer receives the time (`at`) and pre-generated notes in its
  actions; the hook owns side effects (timers, randomness, audio).
- **Inputs are interchangeable.** The game only sees MIDI numbers. Today answers are compared by
  pitch class, because devices play in different octaves. The keys of the on-screen piano are MIDI
  numbers, in the range the exercise needs.
- **Inputs stay independent of audio.** The microphone source reads from a structural
  `SampleReader`; the feature hook hands it the capture opened by `AudioEngine`.
- **Notation is data-driven.** `<StaffView>` receives a clef, a list of `{ pitch, state }` and
  the index of the current note; it re-renders the SVG when they change.

## Microphone input

```mermaid
sequenceDiagram
  participant Mic as MicrophoneCapture (audio)
  participant Source as microphone source (input)
  participant Tracker as pitch analyzer + note tracker (input)
  participant Hook as useMicrophoneInput (features)
  participant Session as useNoteReadingSession (features)

  Hook->>Mic: audioEngine.openMicrophone() on a user gesture
  loop every animation frame
    Source->>Mic: readFrame(2048 samples)
    Source->>Tracker: frequency, clarity, RMS, time
    Source-->>Hook: onFrame { midi, level } (status panel)
    Tracker-->>Source: MIDI note when a new note starts
    Source->>Hook: NoteInputEvent { midi, source: 'microphone', time }
    Hook->>Session: play(event)
  end
```

Details and thresholds: [features/microphone-input.md](features/microphone-input.md),
[decisions/0006](decisions/0006-microphone-pitch-detection.md).

## State

| State                                      | Where                                                  | Persisted                                         |
| ------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------- |
| Settings of every exercise                 | `features/settings/settingsStore.ts` (Zustand)         | `localStorage` key `piano-piano:settings`         |
| Records (best streak)                      | `features/noteReading/recordsStore.ts` (Zustand)       | `localStorage` key `piano-piano:records`          |
| Latest results of each key signature       | `features/keySignature/progressStore.ts` (Zustand)     | `localStorage` key `piano-piano:key-progress`     |
| Latest results of each written key         | `features/signatureWriting/progressStore.ts` (Zustand) | `localStorage` key `piano-piano:writing-progress` |
| Latest results of each major and minor bar | `features/majorOrMinor/progressStore.ts` (Zustand)     | `localStorage` key `piano-piano:bar-progress`     |
| Latest results of each scale               | `features/scales/progressStore.ts` (Zustand)           | `localStorage` key `piano-piano:scale-progress`   |
| Current key-signature question             | `useReducer` in `useKeySignatureSession`               | No                                                |
| Current key and what is written of it      | `useReducer` in `useSignatureWritingSession`           | No                                                |
| Current bar and what is picked of its key  | `useReducer` in `useMajorOrMinorSession`               | No                                                |
| Current scale and what is played of it     | `useReducer` in `useScaleSession`                      | No                                                |
| Current round, statistics of the session   | `useReducer` in `useNoteReadingSession`                | No                                                |
| Open microphone, what it hears             | `useMicrophoneInput`                                   | No                                                |

Persisted stores declare a `version`; bump it and add a `migrate` function when a field is
renamed, removed or changes type. A new field with a default needs neither: the sanitizing
`merge` fills it in. The app was called Solfeggio until December 2026: each store moves its old
`solfeggio:*` entry to the new key with `renameStorageEntry`.

## Offline and deployment

`vite-plugin-pwa` generates the manifest and a Workbox service worker that precaches the whole
build, including the Bravura music font (embedded in VexFlow's `vexflow/bravura` entry) and the
self-hosted UI fonts. The notation module (VexFlow and its font, about 1 MB) is lazy-loaded
with `React.lazy`, so the page renders while it downloads. The study notes and their Markdown renderer are
another lazy chunk; their pictures (1.6 MB) are precached too. CI deploys to GitHub Pages under `/piano-piano/` with hash routing
(see [0005](decisions/0005-github-pages-hosting.md)).
