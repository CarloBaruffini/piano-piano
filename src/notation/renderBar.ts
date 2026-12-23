import { Accidental, Beam, Formatter, Renderer, Stave, StaveNote, Voice } from 'vexflow/bravura';

import type { Clef, KeySignature, Pitch } from '@/core/music';
import { formatSpelling, tonicOf } from '@/core/music';

import { vexflowKey } from './vexflowKey';

/** A note of a bar, with its colour. */
export interface BarNote {
  readonly pitch: Pitch;
  readonly duration: 'eighth' | 'quarter';
  readonly color: string;
}

export interface RenderBarOptions {
  /** Available width in CSS pixels. */
  readonly width: number;
  readonly clef: Clef;
  readonly signature: KeySignature;
  /** Notes that fill a 4/4. */
  readonly notes: readonly BarNote[];
}

/**
 * Unscaled height: the staff with a ledger line, stems and beams above and below it. It is tight, to
 * leave room for the answers: the bars of the exercise need 102 units, from 3 to 105.
 */
const LOGICAL_HEIGHT = 108;
const STAVE_TOP = -6;
const SIDE_MARGIN = 8;
/** A wider bar would only spread the notes. */
const MAX_LOGICAL_WIDTH = 420;

const DURATIONS = { eighth: '8', quarter: 'q' } as const;

/** Unscaled width that seven notes need after a signature, each accidental taking some more. */
function neededWidth(signature: KeySignature): number {
  return 245 + 10 * Math.abs(signature);
}

/** Zoom applied to VexFlow's default staff size: smaller for long signatures on narrow screens. */
function barScale(width: number, signature: KeySignature): number {
  return width < 480 ? Math.min(1.3, width / neededWidth(signature)) : 1.6;
}

/** Rendered height for a given width, in CSS pixels: the same for every signature. */
function barHeight(width: number): number {
  return Math.round(LOGICAL_HEIGHT * (width < 480 ? 1.3 : 1.6));
}

/** Eighths in half a 4/4 bar: beams do not cross the middle of the bar. */
const HALF_BAR = 4;

/** Indexes of the eighths to beam together: two or more in a row within half a bar. */
function eighthRuns(notes: readonly BarNote[]): readonly (readonly number[])[] {
  const runs: number[][] = [];
  let position = 0;
  let open = false;
  notes.forEach(({ duration }, index) => {
    if (position % HALF_BAR === 0) open = false;
    if (duration === 'eighth') {
      if (open) runs.at(-1)?.push(index);
      else runs.push([index]);
    }
    open = duration === 'eighth';
    position += duration === 'eighth' ? 1 : 2;
  });
  return runs.filter((run) => run.length > 1);
}

/**
 * Draws one bar of 4/4 with its clef and key signature, centred in the available width, into
 * `target` as SVG, replacing its previous content. Only the accidentals that are not in the
 * signature are written, once per bar. VexFlow sets the width of `target`: measure its parent.
 */
export function renderBar(
  target: HTMLDivElement,
  { width, clef, signature, notes }: RenderBarOptions,
): void {
  target.replaceChildren();
  const scale = barScale(width, signature);
  const height = barHeight(width);

  const renderer = new Renderer(target, Renderer.Backends.SVG);
  renderer.resize(width, height);
  const context = renderer.getContext();
  context.scale(scale, scale);

  const logicalWidth = Math.min(width / scale, MAX_LOGICAL_WIDTH);
  const x = (width / scale - logicalWidth) / 2 + SIDE_MARGIN;
  // A smaller staff stays in the middle of the reserved height.
  const y = STAVE_TOP + (height / scale - LOGICAL_HEIGHT) / 2;
  const key = formatSpelling(tonicOf(signature, 'major'));
  const stave = new Stave(x, y, logicalWidth - 2 * SIDE_MARGIN);
  stave.addClef(clef).addKeySignature(key).setContext(context).draw();

  const staveNotes = notes.map(
    ({ pitch, duration }) =>
      new StaveNote({
        clef,
        keys: [vexflowKey(pitch)],
        duration: DURATIONS[duration],
        autoStem: true,
      }),
  );
  const voice = new Voice({ numBeats: 4, beatValue: 4 }).addTickables(staveNotes);
  Accidental.applyAccidentals([voice], key);
  const beams = eighthRuns(notes).map(
    (indexes) =>
      new Beam(
        indexes.flatMap((index) => staveNotes[index] ?? []),
        true,
      ),
  );

  staveNotes.forEach((note, index) => {
    const color = notes[index]?.color ?? '';
    const style = { fillStyle: color, strokeStyle: color };
    note.setStyle(style);
    for (const modifier of note.getModifiers()) modifier.setStyle(style);
  });

  new Formatter().joinVoices([voice]).formatToStave([voice], stave);
  voice.draw(context, stave);
  for (const beam of beams) beam.setContext(context).draw();
}
