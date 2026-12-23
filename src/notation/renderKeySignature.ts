import { Renderer, Stave } from 'vexflow/bravura';

import type { Clef, KeySignature } from '@/core/music';
import { spellingName, tonicOf } from '@/core/music';

export interface RenderKeySignatureOptions {
  /** Available width in CSS pixels. */
  readonly width: number;
  readonly clef: Clef;
  readonly signature: KeySignature;
}

/** Unscaled size: a short staff with room for the clef and seven accidentals. */
const LOGICAL_WIDTH = 176;
const LOGICAL_HEIGHT = 92;
const SIDE_MARGIN = 6;
/** VexFlow leaves four empty spaces above the staff; two are enough without notes. */
const SPACES_ABOVE = 2.2;

/** Zoom applied to VexFlow's default staff size; smaller on narrow screens. */
function signatureScale(width: number): number {
  return width < 480 ? 1.7 : 2.2;
}

/** VexFlow's name of a signature: its major key with ASCII accidentals, e.g. `Bb`. */
function vexflowKeySpec(signature: KeySignature): string {
  return spellingName(tonicOf(signature, 'major'), 'letter').replace('♯', '#').replace('♭', 'b');
}

/**
 * Draws a short stave with `clef` and `signature`, centred in the available width, into
 * `target` as SVG, replacing its previous content. VexFlow sets the width of `target`:
 * measure its parent.
 */
export function renderKeySignature(
  target: HTMLDivElement,
  { width, clef, signature }: RenderKeySignatureOptions,
): void {
  target.replaceChildren();
  const scale = signatureScale(width);

  const renderer = new Renderer(target, Renderer.Backends.SVG);
  renderer.resize(width, Math.round(LOGICAL_HEIGHT * scale));
  const context = renderer.getContext();
  context.scale(scale, scale);

  const x = (width / scale - LOGICAL_WIDTH) / 2 + SIDE_MARGIN;
  const stave = new Stave(x, 0, LOGICAL_WIDTH - 2 * SIDE_MARGIN, {
    spaceAboveStaffLn: SPACES_ABOVE,
  });
  stave.addClef(clef).addKeySignature(vexflowKeySpec(signature));
  stave.setContext(context).draw();
}
