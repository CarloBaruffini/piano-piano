import type { Feedback } from '@/components/FeedbackLine';
import type { ScaleQuestion, ScaleSessionState } from '@/core/exercises/scales';
import { TOP_NOTE_INDEX } from '@/core/exercises/scales';
import type { NamingSystem, ScaleNote } from '@/core/music';
import {
  DEGREE_NUMERALS,
  modeOfScale,
  pitchClassNames,
  signatureAccidentals,
  stepBetween,
} from '@/core/music';
import { accidentalList, noteName, raisedName, tonicName } from '@/features/keyPractice';
import { t } from '@/i18n';

const texts = t.scales;

/** `Si minore armonica`. */
export function scaleName(
  { signature, type }: Pick<ScaleQuestion, 'signature' | 'type'>,
  naming: NamingSystem,
): string {
  return texts.names[type](tonicName(signature, modeOfScale(type), naming));
}

/** Name of a note of the scale as it is on the staff, with the natural sign when it is written. */
function nameOf({ pitch, change }: ScaleNote, naming: NamingSystem): string {
  return change === null ? noteName(pitch, naming) : raisedName(pitch, naming);
}

/** Why a degree is not the one of the signature, or is again. */
function changeRule({ change }: ScaleNote, type: ScaleQuestion['type']): string {
  if (change === 'restored') return texts.rules.melodicDown;
  if (change === null) return '';
  return type === 'melodic' ? texts.rules.melodicUp : texts.rules.harmonic;
}

/** How to find a note of the scale from the one before it, without naming it. */
function noteRule({ notes, type }: ScaleQuestion, index: number): string {
  const [previous, note] = [notes[index - 1], notes[index]];
  if (!previous || !note) return texts.rules.tonic;
  const step = texts.rules.step(
    DEGREE_NUMERALS[previous.degree],
    DEGREE_NUMERALS[note.degree],
    stepBetween(previous, note),
  );
  return [step, changeRule(note, type)].filter(Boolean).join(' ');
}

/** The accidentals of the scale, to connect it with its key signature. */
function accidentalsOf({ signature, type, notes }: ScaleQuestion, naming: NamingSystem): string {
  const accidentals = signatureAccidentals(signature);
  const [first = '', second = ''] = notes
    .filter(({ change }) => change === 'raised')
    .map((note) => nameOf(note, naming));
  const ofSignature = accidentals.length > 0 ? accidentalList(accidentals, naming) : '';
  if (type === 'harmonic') return texts.harmonicNotes(ofSignature, first);
  if (type === 'melodic') return texts.melodicNotes(ofSignature, first, second);
  return accidentalList(accidentals, naming);
}

/** The message under the staff: the task, each degree, the rule after a mistake, the whole scale. */
export function feedbackFor(
  { question, lastEvent: event }: Pick<ScaleSessionState, 'question' | 'lastEvent'>,
  naming: NamingSystem,
): Feedback {
  const { notes, type } = question;
  switch (event.kind) {
    case 'asked':
      return { text: type === 'melodic' ? texts.askUpAndDown : texts.ask, tone: 'neutral' };
    case 'solved':
      return {
        text: texts.solved(scaleName(question, naming), accidentalsOf(question, naming)),
        tone: 'correct',
      };
    case 'correct': {
      const note = notes[event.index];
      // Only the melodic scale goes on after the top note.
      if (!note || event.index === TOP_NOTE_INDEX) return { text: texts.turn, tone: 'correct' };
      return {
        text: texts.correct(DEGREE_NUMERALS[note.degree], nameOf(note, naming)),
        tone: 'correct',
      };
    }
    case 'wrong': {
      const note = notes[event.index];
      const played = pitchClassNames(event.played, naming).join('/');
      if (!note || !event.reveal) {
        return { text: texts.wrong(played, noteRule(question, event.index)), tone: 'wrong' };
      }
      const name = nameOf(note, naming);
      return {
        text: texts.wrong(
          played,
          event.index === 0
            ? texts.revealedTonic(name)
            : texts.revealed(DEGREE_NUMERALS[note.degree], name),
        ),
        tone: 'wrong',
      };
    }
  }
}
