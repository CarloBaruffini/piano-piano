/** A heading of the notes and its address, unique in the document. */
export interface NotesHeading {
  readonly title: string;
  readonly slug: string;
}

/** A `###` heading with the Markdown under it. */
export interface NotesSection extends NotesHeading {
  readonly body: string;
}

/** A `##` heading: the Markdown before its first section, then its sections. */
export interface NotesTopic extends NotesSection {
  readonly sections: readonly NotesSection[];
}

/** The notes, split by heading. */
export interface NotesOutline {
  /** Markdown between the title of the document and its first topic, often empty. */
  readonly intro: string;
  readonly topics: readonly NotesTopic[];
}

/** A place in the notes: a topic, or one of its sections. */
export interface NotesPlace {
  readonly topic: NotesTopic;
  readonly section: NotesSection | null;
}

const HEADING = /^(#{1,3})\s+(.+?)\s*#*$/;
const CODE_FENCE = /^\s*(```|~~~)/;
const INLINE_MARKUP = /[*`\\]/g;

/** Address of a title: `Tonalità e armatura` becomes `tonalita-e-armatura`. */
export function slugify(title: string): string {
  return title
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

interface Part {
  readonly level: number;
  readonly title: string;
  readonly lines: string[];
}

/** Cuts the document at its headings; the first part is what comes before any of them. */
function splitAtHeadings(markdown: string): Part[] {
  let current: Part = { level: 0, title: '', lines: [] };
  const parts = [current];
  let inCode = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (CODE_FENCE.test(line)) inCode = !inCode;
    const [, marks, title] = (inCode ? null : HEADING.exec(line)) ?? [];
    if (marks === undefined || title === undefined) {
      current.lines.push(line);
    } else {
      current = { level: marks.length, title: title.replace(INLINE_MARKUP, ''), lines: [] };
      parts.push(current);
    }
  }
  return parts;
}

/**
 * Splits the notes into topics (`##`) and sections (`###`). Repeated titles get a numbered address.
 */
export function parseNotes(markdown: string): NotesOutline {
  const usedSlugs = new Set<string>();
  const uniqueSlug = (title: string) => {
    const base = slugify(title);
    let slug = base;
    for (let count = 2; usedSlugs.has(slug); count++) slug = `${base}-${count}`;
    usedSlugs.add(slug);
    return slug;
  };

  const intro: string[] = [];
  const topics: (NotesTopic & { readonly sections: NotesSection[] })[] = [];
  for (const { level, title, lines } of splitAtHeadings(markdown)) {
    const body = lines.join('\n').trim();
    const topic = topics.at(-1);
    if (level === 2) {
      topics.push({ title, slug: uniqueSlug(title), body, sections: [] });
    } else if (level === 3 && topic) {
      topic.sections.push({ title, slug: uniqueSlug(title), body });
    } else if (body !== '') {
      intro.push(body);
    }
  }
  return { intro: intro.join('\n\n'), topics };
}

/** Finds the topic or the section with an address. */
export function findPlace(outline: NotesOutline, slug: string): NotesPlace | undefined {
  for (const topic of outline.topics) {
    if (topic.slug === slug) return { topic, section: null };
    const section = topic.sections.find((item) => item.slug === slug);
    if (section) return { topic, section };
  }
  return undefined;
}

/** Every heading of the notes, in reading order. */
export function allHeadings(outline: NotesOutline): readonly NotesHeading[] {
  return outline.topics.flatMap((topic) => [topic, ...topic.sections]);
}
