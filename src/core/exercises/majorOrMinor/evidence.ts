import type { KeyMode, KeySignature, Pitch, Spelling } from '@/core/music';
import { accidentalInSignature, isSameSpelling, minorLeadingNote, tonicOf } from '@/core/music';

/**
 * What tells the key of a bar apart from its relative, and the notes that show it:
 * - `leadingNote`: the seventh degree of the minor key is raised and rises to the tonic. `raised`
 *   lists the raised degrees, the sixth too in the melodic scale;
 * - `passingNote`: the only accidental, `raised`, is not that leading note, so the key is major;
 * - `frame`: no accidentals, and the bar starts and ends on the tonic of the key;
 * - `noLeadingNote`: no accidentals, not even on the seventh degree of the minor, so the key is major.
 */
export type KeyEvidence = {
  readonly mode: KeyMode;
  /** Indexes of the notes to look at, in order. */
  readonly noteIndexes: readonly number[];
} & (
  | { readonly kind: 'leadingNote' | 'passingNote'; readonly raised: readonly Spelling[] }
  | { readonly kind: 'frame' | 'noLeadingNote' }
);

/**
 * Works out the key of a bar as a reader would, from the signature and the notes alone: a raised
 * seventh degree means minor; without it, a bar framed by the minor tonic is minor and any other
 * is major.
 */
export function evidenceOf(signature: KeySignature, notes: readonly Pitch[]): KeyEvidence {
  const minorTonic = tonicOf(signature, 'minor');
  const leadingNote = minorLeadingNote(signature);
  const indexesOf = (matches: (note: Pitch, index: number) => boolean) =>
    notes.flatMap((note, index) => (matches(note, index) ? [index] : []));

  const altered = indexesOf(
    ({ letter, accidental }) => accidental !== accidentalInSignature(signature, letter),
  );
  if (altered.length > 0) {
    const raised = distinct(altered.flatMap((index) => notes[index] ?? []));
    if (raised.some((note) => isSameSpelling(note, leadingNote))) {
      const goals = altered.map((index) =>
        notes.findIndex((note, later) => later > index && isSameSpelling(note, minorTonic)),
      );
      return {
        kind: 'leadingNote',
        mode: 'minor',
        raised,
        noteIndexes: indexesOf((_, index) => altered.includes(index) || goals.includes(index)),
      };
    }
    return {
      kind: 'passingNote',
      mode: 'major',
      raised,
      // The note it leads to shows that it is only passing.
      noteIndexes: indexesOf((_, index) => altered.includes(index) || altered.includes(index - 1)),
    };
  }

  const isFramedBy = (tonic: Spelling) =>
    [notes[0], notes.at(-1)].every((note) => note && isSameSpelling(note, tonic));
  const frame = [0, notes.length - 1];
  if (isFramedBy(minorTonic)) return { kind: 'frame', mode: 'minor', noteIndexes: frame };
  if (isFramedBy(tonicOf(signature, 'major'))) {
    return { kind: 'frame', mode: 'major', noteIndexes: frame };
  }
  return {
    kind: 'noLeadingNote',
    mode: 'major',
    noteIndexes: indexesOf(({ letter }) => letter === leadingNote.letter),
  };
}

function distinct(notes: readonly Spelling[]): readonly Spelling[] {
  return notes
    .filter((note, index) => notes.findIndex((other) => isSameSpelling(other, note)) === index)
    .map(({ letter, accidental }) => ({ letter, accidental }));
}
