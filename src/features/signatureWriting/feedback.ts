import type { Feedback } from '@/components/FeedbackLine';
import type {
  WritingMistake,
  WritingQuestion,
  WritingSessionState,
} from '@/core/exercises/signatureWriting';
import type { NamingSystem, Spelling } from '@/core/music';
import { signatureAccidentals, spellingName } from '@/core/music';
import { keyName, tonicName } from '@/features/keyPractice';
import { t } from '@/i18n';

/** `Fa♯, Do♯`, or "nessuna alterazione". */
export function accidentalList(accidentals: readonly Spelling[], naming: NamingSystem): string {
  if (accidentals.length === 0) return t.signatureWriting.none;
  return accidentals.map((accidental) => spellingName(accidental, naming)).join(', ');
}

/** How to find the number of accidentals of a key, without telling it. */
function countRule({ signature, mode }: WritingQuestion, naming: NamingSystem): string {
  const rules = t.signatureWriting.countRule;
  if (mode === 'minor') return rules.minor(tonicName(signature, mode, naming));
  if (signature === 0) return rules.none;
  if (signature > 0) return rules.sharps;
  return signature === -1 ? rules.oneFlat : rules.flats;
}

function mistakeText(
  mistake: WritingMistake,
  question: WritingQuestion,
  naming: NamingSystem,
): string {
  const texts = t.signatureWriting.mistakes;
  const { signature, mode } = question;
  switch (mistake.kind) {
    case 'mixed':
      return texts.mixed;
    case 'wrongKind': {
      const key = keyName(signature, mode, naming);
      return signature > 0 ? texts.needsSharps(key) : texts.needsFlats(key);
    }
    case 'order': {
      const [first] = signatureAccidentals(signature);
      const text = signature > 0 ? texts.sharpOrder : texts.flatOrder;
      return text(
        mistake.index + 1,
        spellingName(mistake.entered, naming),
        first ? spellingName(first, naming) : '',
      );
    }
    case 'count':
      return texts.count(countRule(question, naming));
  }
}

/** The message under the staff: the task, the rule after a mistake, then the signature. */
export function feedbackFor(
  { question, lastEvent: event }: Pick<WritingSessionState, 'question' | 'lastEvent'>,
  naming: NamingSystem,
): Feedback {
  const texts = t.signatureWriting;
  const { signature, mode } = question;
  const key = keyName(signature, mode, naming);
  const accidentals = accidentalList(signatureAccidentals(signature), naming);

  switch (event.kind) {
    case 'asked':
      return { text: texts.ask, tone: 'neutral' };
    case 'solved':
      return { text: texts.solved(key, accidentals), tone: 'correct' };
    case 'wrong':
      if (!event.reveal)
        return { text: mistakeText(event.mistake, question, naming), tone: 'wrong' };
      return {
        text:
          mode === 'major'
            ? texts.revealedMajor(key, accidentals)
            : texts.revealedMinor(key, keyName(signature, 'major', naming), accidentals),
        tone: 'wrong',
      };
  }
}
