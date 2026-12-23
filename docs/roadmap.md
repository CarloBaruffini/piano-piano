# Roadmap

Ideas for the app, in the order we plan to tackle them. Each item gets its own
plan, a page in [features/](features/) and, when it introduces a dependency or an
architectural choice, an ADR in [decisions/](decisions/).

Status: ✅ done · 🚧 in progress · 📋 planned · 💡 idea

| #   | Item                                                                         | Status | Notes                                                                                                     |
| --- | ---------------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------- |
| 0   | Single-file prototype                                                        | ✅     | Kept in git history (`legacy/note-reading.html` until the port was complete)                              |
| 1   | Foundation: React + TS + Vite, tooling, CI/CD, docs                          | ✅     | ADRs 0001–0005                                                                                            |
| 2   | Port the note-reading exercise with feature parity, PWA                      | ✅     | [features/note-reading.md](features/note-reading.md)                                                      |
| 3   | MIDI keyboard input (Web MIDI API)                                           | 📋     | New `NoteInputSource`. Not supported by Safari / iOS                                                      |
| 4   | Extended keyboard: 61 or 88 keys, scroll/zoom on mobile, "exact octave" mode | 📋     | `Pitch` already carries the octave, and `Piano` takes any range of keys (ADR 0012)                        |
| 5   | Grand staff (treble + bass together)                                         | 📋     | Needs a two-stave layout in `notation/`                                                                   |
| 6   | Metronome                                                                    | 📋     | Look-ahead scheduler on the Web Audio clock                                                               |
| 7   | Note durations and rhythm reading                                            | 📋     | Builds on the metronome; timing evaluation in `core/`                                                     |
| 8   | Microphone input for acoustic instruments                                    | ✅     | [features/microphone-input.md](features/microphone-input.md), ADR 0006. Monophonic; chords need ML models |
| 9   | Load scores (MusicXML) and play along                                        | 💡     | OpenSheetMusicDisplay inside `notation/`                                                                  |
| 10  | Home page with several exercises                                             | ✅     | ADR 0007                                                                                                  |
| 11  | Key-signature exercise                                                       | ✅     | [features/key-signature.md](features/key-signature.md), ADR 0008                                          |
| 12  | Signature-writing exercise: from the key to its accidentals                  | ✅     | [features/signature-writing.md](features/signature-writing.md), ADR 0009                                  |
| 13  | "Major or minor?" exercise: tell the relative keys apart from a bar of music | ✅     | [features/major-or-minor.md](features/major-or-minor.md), ADR 0010                                        |
| 14  | Study notes, linked with the exercises                                       | ✅     | [features/notes.md](features/notes.md), ADR 0011                                                          |
| 15  | Scale exercise: play major and minor scales note by note                     | ✅     | [features/scales.md](features/scales.md), ADR 0012                                                        |
| 16  | Note reading with a key signature, bars and natural signs                    | ✅     | [features/note-reading.md](features/note-reading.md), ADR 0013                                            |
| —   | Sampled piano sound                                                          | 💡     | e.g. `smplr`, behind `AudioEngine`                                                                        |
| —   | English UI translation                                                       | 💡     | Strings are already centralised in `src/i18n/`                                                            |
