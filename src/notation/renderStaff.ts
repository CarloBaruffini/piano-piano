import {
  Accidental,
  BarNote,
  Formatter,
  Renderer,
  Stave,
  StaveNote,
  Voice,
  VoiceMode,
} from 'vexflow/bravura';

import type { Accidental as AccidentalSign, Clef, KeySignature, Pitch } from '@/core/music';
import { formatSpelling, tonicOf } from '@/core/music';

import { vexflowKey } from './vexflowKey';

/** A note to draw, with its colour. */
export interface StaffNote {
  readonly pitch: Pitch;
  /** Accidental to write before the note: 0 is a natural sign, `null` nothing. */
  readonly sign: AccidentalSign | null;
  readonly color: string;
}

export interface RenderStaffOptions {
  /** Available width in CSS pixels. */
  readonly width: number;
  readonly clef: Clef;
  readonly signature: KeySignature;
  readonly notes: readonly StaffNote[];
  /** Notes between two bar lines, or `null` to draw none. */
  readonly barLength: number | null;
}

export interface StaffLayout {
  /** Horizontal centre of each note head, in CSS pixels from the left edge of the target. */
  readonly noteCenters: readonly number[];
  /** Rendered height in CSS pixels. */
  readonly height: number;
}

/** Unscaled height: the staff plus two ledger lines and stems above and below it. */
const LOGICAL_HEIGHT = 134;
const STAVE_TOP = 4;
const SIDE_MARGIN = 10;
/** Space between the key signature and the first note, on top of VexFlow's. */
const SPACE_AFTER_SIGNATURE = 8;

const SIGNS: Record<AccidentalSign, string> = { [-1]: 'b', 0: 'n', 1: '#', 2: '##' };

/** Largest zoom applied to VexFlow's default staff size; smaller on narrow screens. */
function maxStaffScale(width: number): number {
  return width < 480 ? 1.3 : 1.65;
}

/** Unscaled width that the notes of bars need after a signature, with some accidentals. */
function neededWidth(signature: KeySignature, noteCount: number): number {
  return 88 + 10 * Math.abs(signature) + 29 * noteCount;
}

/** Rendered height of the staff for a given width, in CSS pixels: the same for every signature. */
function staffHeight(width: number): number {
  return Math.round(LOGICAL_HEIGHT * maxStaffScale(width));
}

/**
 * Draws a stave with `clef`, `signature` and `notes` (quarter notes, evenly spaced) into `target` as SVG,
 * replacing its previous content. Long signatures make it smaller on narrow screens. VexFlow sets the width of `target`: measure its parent.
 */
export function renderStaff(
  target: HTMLDivElement,
  { width, clef, signature, notes, barLength }: RenderStaffOptions,
): StaffLayout {
  target.replaceChildren();
  const height = staffHeight(width);
  const scale =
    barLength === null
      ? maxStaffScale(width)
      : Math.min(maxStaffScale(width), width / neededWidth(signature, notes.length));

  const renderer = new Renderer(target, Renderer.Backends.SVG);
  renderer.resize(width, height);
  const context = renderer.getContext();
  context.scale(scale, scale);

  // A smaller staff stays in the middle of the reserved height.
  const y = STAVE_TOP + (height / scale - LOGICAL_HEIGHT) / 2;
  const stave = new Stave(SIDE_MARGIN, y, width / scale - 2 * SIDE_MARGIN);
  stave.addClef(clef);
  if (signature !== 0) stave.addKeySignature(formatSpelling(tonicOf(signature, 'major')));
  if (signature !== 0) stave.setNoteStartX(stave.getNoteStartX() + SPACE_AFTER_SIGNATURE);
  stave.setContext(context).draw();

  if (notes.length === 0) return { noteCenters: [], height };

  const staveNotes = notes.map(({ pitch, sign, color }) => {
    const style = { fillStyle: color, strokeStyle: color };
    const note = new StaveNote({ clef, keys: [vexflowKey(pitch)], duration: 'q', autoStem: true });
    if (sign !== null) note.addModifier(new Accidental(SIGNS[sign]).setStyle(style), 0);
    return note.setStyle(style);
  });

  const tickables = staveNotes.flatMap((note, index) =>
    barLength !== null && index > 0 && index % barLength === 0 ? [new BarNote(), note] : [note],
  );
  const voice = new Voice({ numBeats: staveNotes.length, beatValue: 4 })
    .setMode(VoiceMode.SOFT)
    .addTickables(tickables);
  new Formatter().joinVoices([voice]).formatToStave([voice], stave);
  voice.draw(context, stave);

  return {
    noteCenters: staveNotes.map((note) => (note.getAbsoluteX() + note.getGlyphWidth() / 2) * scale),
    height,
  };
}
