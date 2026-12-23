import {
  Accidental,
  Formatter,
  Renderer,
  Stave,
  StaveNote,
  Voice,
  VoiceMode,
} from 'vexflow/bravura';

import type { Clef, Pitch } from '@/core/music';

import { vexflowKey } from './vexflowKey';

/** One of the eight places of a scale: its degree is always written, its note once it was played. */
export interface ScaleSlot {
  /** Text under the staff, e.g. `VII`. */
  readonly degree: string;
  /** Distance from the previous note, written over the staff between the two, e.g. `T`. */
  readonly step: string | null;
  readonly note: ScaleSlotNote | null;
}

export interface ScaleSlotNote {
  readonly pitch: Pitch;
  readonly color: string;
  /** Whether to write the natural sign of a note without accidentals. */
  readonly natural: boolean;
}

export interface RenderScaleOptions {
  /** Available width in CSS pixels. */
  readonly width: number;
  readonly clef: Clef;
  readonly slots: readonly ScaleSlot[];
}

export interface ScaleLayout {
  /** Horizontal centre of each slot, in CSS pixels from the left edge of the target. */
  readonly slotCenters: readonly number[];
}

/**
 * Unscaled height: the staff, a ledger line below and one above with a note on top of it, the steps over
 * them and the degrees under them.
 */
const LOGICAL_HEIGHT = 138;
const STAVE_TOP = 18;
const SIDE_MARGIN = 10;
/** From the edges of the staff to the first and last note: room for the clef and an accidental. */
const FIRST_NOTE_OFFSET = 59;
const LAST_NOTE_OFFSET = 13;
/** A wider staff would only spread the notes. */
const MAX_LOGICAL_WIDTH = 500;

/** Baselines of the texts and height of the brackets that join two notes. */
const STEP_BASELINE = 11;
const BRACKET_TOP = 15;
const BRACKET_HEIGHT = 4;
const BRACKET_GAP = 3;
const DEGREE_BASELINE = LOGICAL_HEIGHT - 5;

const TEXT_FONT = "'Inter Variable', system-ui, sans-serif";
/** The staff is always drawn on light paper, so these do not follow the theme. */
const TEXT_COLOR = '#6f685c';

/** Zoom applied to VexFlow's default staff size; smaller on narrow screens. */
function scaleZoom(width: number): number {
  return width < 480 ? Math.min(1.3, width / 260) : 1.4;
}

/** Rendered height for a given width, in CSS pixels. */
function scaleHeight(width: number): number {
  return Math.round(LOGICAL_HEIGHT * (width < 480 ? 1.3 : 1.4));
}

/**
 * Draws a stave with `clef` and the notes of `slots`, evenly spaced, into `target` as SVG, replacing its
 * previous content. A note does not move when the next ones appear. VexFlow sets the width of `target`:
 * measure its parent.
 */
export function renderScale(
  target: HTMLDivElement,
  { width, clef, slots }: RenderScaleOptions,
): ScaleLayout {
  target.replaceChildren();
  const zoom = scaleZoom(width);
  const height = scaleHeight(width);

  const renderer = new Renderer(target, Renderer.Backends.SVG);
  renderer.resize(width, height);
  const context = renderer.getContext();
  context.scale(zoom, zoom);

  const staveWidth = Math.min(width / zoom, MAX_LOGICAL_WIDTH) - 2 * SIDE_MARGIN;
  const x = (width / zoom - staveWidth) / 2;
  const stave = new Stave(x, STAVE_TOP, staveWidth, { spaceAboveStaffLn: 3.6 });
  stave.addClef(clef).setContext(context).draw();

  const spacing = (staveWidth - FIRST_NOTE_OFFSET - LAST_NOTE_OFFSET) / (slots.length - 1);
  const centers = slots.map((_, index) => x + FIRST_NOTE_OFFSET + spacing * index);

  slots.forEach(({ degree, step, note }, index) => {
    const center = centers[index] ?? 0;
    if (note) drawNote(note, center);

    context.save();
    context.setFillStyle(TEXT_COLOR).setStrokeStyle(TEXT_COLOR);
    context.setFont(TEXT_FONT, '10px', 600);
    drawCentred(degree, center, DEGREE_BASELINE);
    if (step !== null) drawStep(step, center - spacing, center);
    context.restore();
  });

  function drawNote({ pitch, color, natural }: ScaleSlotNote, center: number) {
    const style = { fillStyle: color, strokeStyle: color };
    const staveNote = new StaveNote({
      clef,
      keys: [vexflowKey(pitch)],
      duration: 'q',
      autoStem: true,
    });
    const accidental = accidentalSign(pitch, natural);
    if (accidental) staveNote.addModifier(new Accidental(accidental).setStyle(style), 0);
    // Without stems, as scales are written in theory books: on a phone they would touch the accidentals.
    staveNote.setStyle(style).setStemStyle({ strokeStyle: 'none' });
    staveNote.setStave(stave);

    // Formatted alone, then moved: the formatter would space the notes by their accidentals.
    const voice = new Voice({ numBeats: 1, beatValue: 4 })
      .setMode(VoiceMode.SOFT)
      .addTickables([staveNote]);
    new Formatter().joinVoices([voice]).format([voice]);
    const tick = staveNote.checkTickContext();
    const drawnCenter = staveNote.getAbsoluteX() + staveNote.getGlyphWidth() / 2;
    tick.setX(tick.getX() + center - drawnCenter);
    voice.draw(context, stave);
  }

  function drawCentred(text: string, center: number, baseline: number) {
    context.fillText(text, center - context.measureText(text).width / 2, baseline);
  }

  function drawStep(step: string, from: number, to: number) {
    drawCentred(step, (from + to) / 2, STEP_BASELINE);
    const [left, right] = [from + BRACKET_GAP, to - BRACKET_GAP];
    context
      .beginPath()
      .moveTo(left, BRACKET_TOP + BRACKET_HEIGHT)
      .lineTo(left, BRACKET_TOP)
      .lineTo(right, BRACKET_TOP)
      .lineTo(right, BRACKET_TOP + BRACKET_HEIGHT)
      .stroke();
  }

  return { slotCenters: centers.map((center) => center * zoom) };
}

/** VexFlow's name of the accidental to write before a note, if any. */
function accidentalSign({ accidental }: Pitch, natural: boolean): string | null {
  if (accidental === 0) return natural ? 'n' : null;
  return { [-1]: 'b', 1: '#', 2: '##' }[accidental];
}
