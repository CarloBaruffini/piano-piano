import styles from './FeedbackLine.module.css';

export type FeedbackTone = 'neutral' | 'correct' | 'wrong' | 'complete';

/** What to tell the user after an answer. */
export interface Feedback {
  readonly text: string;
  readonly tone: FeedbackTone;
}

export interface FeedbackLineProps {
  readonly feedback: Feedback;
}

/** The message under the staff, announced by screen readers when it changes. */
export function FeedbackLine({ feedback }: FeedbackLineProps) {
  return (
    <p className={styles.feedback} data-tone={feedback.tone} aria-live="polite">
      {feedback.text}
    </p>
  );
}
