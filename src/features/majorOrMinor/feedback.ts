import type { Feedback } from '@/components/FeedbackLine';
import type { BarSessionState, KeyEvidence } from '@/core/exercises/majorOrMinor';
import { evidenceOf } from '@/core/exercises/majorOrMinor';
import type { KeySignature, NamingSystem, Spelling } from '@/core/music';
import { letterName, minorLeadingNote, spellingName } from '@/core/music';
import { keyName, majorRule, tonicName } from '@/features/keyPractice';
import { t } from '@/i18n';

/** Name of a raised note as it is written on the staff: a natural sign is part of it. */
function raisedName(note: Spelling, naming: NamingSystem): string {
  const { natural, doubleSharp } = t.majorOrMinor.raised;
  if (note.accidental === 0) return natural(letterName(note.letter, naming));
  if (note.accidental === 2) return doubleSharp(letterName(note.letter, naming));
  return spellingName(note, naming);
}

/** What in the bar shows its key. */
function proofText(evidence: KeyEvidence, signature: KeySignature, naming: NamingSystem): string {
  const texts = t.majorOrMinor.proof;
  const minorTonic = tonicName(signature, 'minor', naming);
  const minor = keyName(signature, 'minor', naming);
  const leadingNote = raisedName(minorLeadingNote(signature), naming);

  switch (evidence.kind) {
    case 'leadingNote': {
      const [first = '', second] = evidence.raised.map((note) => raisedName(note, naming));
      return second === undefined
        ? texts.leadingNote(first, minorTonic)
        : texts.melodic(first, second, minorTonic);
    }
    case 'passingNote': {
      const [note = ''] = evidence.raised.map((raised) => raisedName(raised, naming));
      return texts.passingNote(note, leadingNote, minor);
    }
    case 'noLeadingNote':
      return texts.noLeadingNote(leadingNote, minor);
    case 'frame':
      return evidence.mode === 'minor'
        ? texts.frameMinor(minorTonic)
        : texts.frameMajor(leadingNote, tonicName(signature, 'major', naming));
  }
}

/** The message under the staff: the task, where to look after a mistake, then the key and its proof. */
export function feedbackFor(
  { question, lastEvent: event }: Pick<BarSessionState, 'question' | 'lastEvent'>,
  naming: NamingSystem,
): Feedback {
  const texts = t.majorOrMinor;
  if (event.kind === 'asked') return { text: texts.ask, tone: 'neutral' };

  const { signature, mode, notes } = question;
  const evidence = evidenceOf(signature, notes);
  const key = keyName(signature, mode, naming);
  const proof = proofText(evidence, signature, naming);
  if (event.kind === 'solved') return { text: texts.solved(key, proof), tone: 'correct' };

  if (event.reveal) {
    const relative = keyName(signature, mode === 'major' ? 'minor' : 'major', naming);
    return { text: texts.revealed(key, relative, proof), tone: 'wrong' };
  }
  if (event.mistake === 'mode') {
    const { frame, leadingNote } = texts.wrongMode;
    return { text: evidence.kind === 'frame' ? frame : leadingNote, tone: 'wrong' };
  }
  const named = t.keyPractice.keyName(spellingName(event.named.tonic, naming), event.named.mode);
  const rule = `${majorRule(signature, naming)} ${t.keyPractice.minorRule}`;
  return { text: t.keyPractice.wrong(named, rule), tone: 'wrong' };
}
