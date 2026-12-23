import type { Feedback } from '@/components/FeedbackLine';
import type { KeySessionState } from '@/core/exercises/keySignature';
import { currentKeyMode } from '@/core/exercises/keySignature';
import type { KeySignature, NamingSystem } from '@/core/music';
import { keyName, lastAccidentalName, majorRule, tonicName } from '@/features/keyPractice';
import { t } from '@/i18n';

/** Why a signature has its major key, naming it. */
function majorExplanation(signature: KeySignature, naming: NamingSystem): string {
  const explained = t.keySignature.majorExplained;
  const key = keyName(signature, 'major', naming);
  if (signature === 0) return explained.none(key);
  if (signature > 0) return explained.sharps(lastAccidentalName(signature, naming), key);
  if (signature === -1) return explained.oneFlat(key);
  return explained.flats(key);
}

/** The message under the staff: the question, the rule after a mistake, then the explanation. */
export function feedbackFor(
  state: Pick<KeySessionState, 'mode' | 'question' | 'stepIndex' | 'lastEvent'>,
  naming: NamingSystem,
): Feedback {
  const texts = t.keySignature;
  const { mode, lastEvent: event } = state;
  const { signature } = state.question;
  const asked = currentKeyMode(state);
  const major = keyName(signature, 'major', naming);
  const minor = keyName(signature, 'minor', naming);
  const majorTonic = tonicName(signature, 'major', naming);

  switch (event.kind) {
    case 'asked':
      return { text: texts.ask[mode], tone: 'neutral' };
    case 'nextStep':
      return { text: texts.askRelative(major), tone: 'correct' };
    case 'solved':
      return {
        text:
          mode === 'relative'
            ? texts.solvedBoth(major, minor)
            : texts.solved(mode === 'major' ? major : minor),
        tone: 'correct',
      };
    case 'wrong': {
      if (event.reveal) {
        const toMinor = texts.minorExplained(majorTonic, minor);
        const text = {
          major: majorExplanation(signature, naming),
          minor: `${majorExplanation(signature, naming)} ${toMinor}`,
          // In the second step of the relative mode the major key is already known.
          relative: asked === 'major' ? majorExplanation(signature, naming) : toMinor,
        }[mode];
        return { text, tone: 'wrong' };
      }
      const rule = {
        major: majorRule(signature, naming),
        minor: `${majorRule(signature, naming)} ${t.keyPractice.minorRule}`,
        relative:
          asked === 'major' ? majorRule(signature, naming) : texts.minorRuleFrom(majorTonic),
      }[mode];
      return {
        text: t.keyPractice.wrong(keyName(event.picked, asked, naming), rule),
        tone: 'wrong',
      };
    }
  }
}
