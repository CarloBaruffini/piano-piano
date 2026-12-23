import { KeySignature, Renderer, Stave } from 'vexflow/bravura';

import type { Clef, Spelling } from '@/core/music';
import { diatonicIndex } from '@/core/music';

export interface RenderKeySignatureOptions {
  /** Available width in CSS pixels. */
  readonly width: number;
  readonly clef: Clef;
  /** Sharps and flats to write after the clef, in any order and number. */
  readonly accidentals: readonly Spelling[];
}

/** Unscaled size: a short staff with room for the clef and seven accidentals. */
const LOGICAL_WIDTH = 176;
const LOGICAL_HEIGHT = 84;
const SIDE_MARGIN = 6;
/** VexFlow leaves four empty spaces above the staff; two are enough without notes. */
const SPACES_ABOVE = 2.3;

/** Zoom applied to VexFlow's default staff size; smaller on narrow screens. */
function signatureScale(width: number): number {
  return width < 480 ? 1.7 : 2.2;
}

/**
 * VexFlow only knows complete signatures by the name of their key. This one draws any list of
 * accidentals, each on its usual line, so that a signature can be shown while it is written.
 */
class WrittenKeySignature extends KeySignature {
  private readonly accidentals: readonly Spelling[];

  constructor(accidentals: readonly Spelling[]) {
    super('C');
    this.accidentals = accidentals;
  }

  override format(): void {
    const stave = this.checkStave();
    this.width = 0;
    this.children = [];
    this.accList = this.accidentals.map(standardPosition);
    this.convertAccLines(stave.getClef());
    this.accList.forEach((accidental, index) => {
      this.convertToGlyph(accidental, this.accList[index + 1] ?? accidental, stave);
    });
    this.calculateDimensions();
    this.formatted = true;
  }
}

/** Top line of the treble staff (F5), where VexFlow starts counting lines downwards. */
const TREBLE_TOP_LINE = diatonicIndex({ letter: 3, accidental: 0, octave: 5 });

/**
 * Type and treble-clef line of an accidental in a signature. By convention sharps go from A4
 * to G5 and flats from F4 to E5; VexFlow shifts the lines for the other clefs.
 */
function standardPosition({ letter, accidental }: Spelling): { type: string; line: number } {
  const isSharp = accidental === 1;
  const firstLetterOfLowerOctave = isSharp ? 5 : 3; // A for sharps, F for flats
  const octave = letter >= firstLetterOfLowerOctave ? 4 : 5;
  const position = diatonicIndex({ letter, accidental: 0, octave });
  return { type: isSharp ? '#' : 'b', line: (TREBLE_TOP_LINE - position) / 2 };
}

/**
 * Draws a short stave with `clef` and `accidentals`, centred in the available width, into
 * `target` as SVG, replacing its previous content. VexFlow sets the width of `target`:
 * measure its parent.
 */
export function renderKeySignature(
  target: HTMLDivElement,
  { width, clef, accidentals }: RenderKeySignatureOptions,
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
  stave.addClef(clef);
  new WrittenKeySignature(accidentals).addToStave(stave);
  stave.setContext(context).draw();
}
