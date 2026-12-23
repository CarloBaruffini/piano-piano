import type { FeedbackLineProps } from '@/components/FeedbackLine';
import { FeedbackLine } from '@/components/FeedbackLine';

import styles from './PracticeFeedback.module.css';

/**
 * The feedback of a key exercise. It has room for the longest explanation, so the answers do not
 * move under the finger after a mistake.
 */
export function PracticeFeedback({ feedback }: FeedbackLineProps) {
  return (
    <div className={styles.slot}>
      <FeedbackLine feedback={feedback} />
    </div>
  );
}
