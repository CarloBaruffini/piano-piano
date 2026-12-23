# Changelog

All notable user-visible changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed

- The app is now called **Piano Piano** and lives at
  https://carlobaruffini.github.io/piano-piano/. Settings and the best streak carry over in the same
  browser; an installed app must be installed again from the new address.
- Rewrote the app in React + TypeScript with the same features as the prototype.
- The music font and UI fonts are bundled with the app: no external CDN is needed.
- Screens open from the top, and coming back to one restores its scroll position.
- Note reading: on phones the less used settings are folded, so the staff and the piano fit on one screen.
- Average response time uses the Italian decimal comma (e.g. 2,4 s).

### Added

- Home page to choose an exercise; note reading is now at `#/lettura-note`.
- Note reading: "Armatura" writes the notes in two bars after a key signature, with natural signs and
  accidentals that last until the bar line. Mistakes recall the rule that was forgotten.
- New exercise "Suona la scala": play major, natural, harmonic and melodic minor scales note by note, on a
  piano that starts from the tonic or on a real instrument. The notes appear on the staff with their degrees
  and the tones and semitones between them.
- New exercise "Tonalità": recognise the major key, the relative minor or both from the key signature.
  Signatures that are missed or slow come up more often, and mistakes are explained.
- New exercise "Armatura di chiave": from a major or minor key, write its accidentals in order.
- New exercise "Maggiore o minore?": name the key of a bar of music, telling a major key from its relative
  minor by its raised degrees or by the note it starts and ends on.
- "Appunti": the study notes of the lessons, with an index, a page per topic, tables and pictures that can be
  read on a phone, and links to and from the exercises. They work offline.
- Microphone input: answer by playing a real instrument (digital piano, guitar, strings…);
  the app shows what it hears and stays silent while listening.
- Installable app (PWA) that works offline after the first visit.
- Automatic deployment to GitHub Pages.

## [0.1.0] - 2026-10-30

### Added

- Single-file prototype: random notes in treble, bass or alto clef, 12-key piano
  (mouse, touch or computer keyboard), optional ledger lines and accidentals,
  synthesized sound, statistics.
