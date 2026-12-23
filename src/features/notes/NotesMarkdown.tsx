import type { Components } from 'react-markdown';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { ZoomableImage } from '@/components/ZoomableImage';
import { t } from '@/i18n';

import { pictureUrl } from './content';
import styles from './NotesMarkdown.module.css';

const PLUGINS = [remarkGfm];

/** A cell with nothing but accidentals: at the size of the text they are too small to tell apart. */
const ONLY_ACCIDENTALS = /^[♯♭♮𝄪𝄫]+$/u;

const COMPONENTS: Components = {
  p: ({ node, children }) => {
    const hasPicture = node?.children.some(
      (child) => child.type === 'element' && child.tagName === 'img',
    );
    // A picture brings its dialog, which cannot be inside a paragraph.
    return hasPicture ? <div className={styles.picture}>{children}</div> : <p>{children}</p>;
  },
  img: ({ src = '', alt = '' }) => (
    <ZoomableImage
      src={pictureUrl(src) ?? src}
      alt={alt}
      zoomLabel={t.notes.zoom(alt)}
      closeLabel={t.notes.closeZoom}
    />
  ),
  table: ({ children }) => (
    <div className={styles.table}>
      <table>{children}</table>
    </div>
  ),
  td: ({ node, children, ...cell }) => {
    const isSign = typeof children === 'string' && ONLY_ACCIDENTALS.test(children);
    return (
      <td {...cell} className={isSign ? styles.sign : undefined}>
        {children}
      </td>
    );
  },
};

/** Text of the notes: wide tables scroll in their own box and pictures open on the whole screen. */
export function NotesMarkdown({ children }: { readonly children: string }) {
  return (
    <div className={styles.text}>
      <Markdown remarkPlugins={PLUGINS} components={COMPONENTS}>
        {children}
      </Markdown>
    </div>
  );
}
