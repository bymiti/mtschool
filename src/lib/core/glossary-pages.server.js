import { t } from '#lib/i18n/index.js';
import { findLesson } from '#lib/dsa/curriculum/index.js';
import { allTerms } from '#lib/dsa/glossary/index.js';
import { lessonPath } from '#lib/dsa/lessons/paths.js';
import { termsByGrade } from './glossary.js';
import { SUBJECTS } from './subjects.js';

/**
 * Data of the glossary pages: the textbook terms of each subject, plus the terms
 * of the algorithm extension on the Tin học page. Server only, since both
 * glossaries are far larger than a page may load as code.
 */

/** @typedef {import('./glossary.js').GlossarySection} GlossarySection */
/** @typedef {import('./glossary-search.js').IndexSection} IndexSection */

/** @type {{ english?: true }} */
const ENGLISH = { english: true };

/**
 * The terms of the algorithm extension as one section, under their own ids. An
 * entry with `vi` has an English term, so its other name is the Vietnamese one.
 * @returns {GlossarySection}
 */
export function extensionSection() {
  const terms = allTerms();
  const byId = new Map(terms.map((e) => [e.id, e]));
  /** @param {import('#lib/dsa/glossary/index.js').GlossaryEntry} e */
  const mark = (e) => (e.vi === undefined ? {} : ENGLISH);
  return {
    id: 'chuyen-sau',
    label: t().extension.title,
    band: 'thpt',
    entries: terms.map((e) => {
      const [topic, slug] = e.lesson.split('/');
      return {
        anchor: e.id,
        term: e.term,
        en: e.vi ?? e.en ?? '',
        ...mark(e),
        def: e.def,
        aka: e.aka ?? [],
        lesson: {
          title: findLesson(slug)?.lesson.title ?? e.lesson,
          path: lessonPath({ topic, slug }),
        },
        see: (e.see ?? []).flatMap((id) => {
          const to = byId.get(id);
          return to ? [{ anchor: id, term: to.term, ...mark(to) }] : [];
        }),
      };
    }),
  };
}

/**
 * The sections of one subject's glossary page.
 * @param {string} subject subject slug
 * @returns {GlossarySection[]}
 */
export function glossarySections(subject) {
  const sections = termsByGrade(subject);
  return subject === 'tin-hoc' ? [...sections, extensionSection()] : sections;
}

/**
 * Every term of every subject without its definition, for the search over all.
 * @returns {IndexSection[]}
 */
export function glossaryIndex() {
  return SUBJECTS.flatMap(({ slug }) =>
    glossarySections(slug).map(({ label, entries }) => ({
      subject: slug,
      label,
      terms: entries.map(({ term, en, anchor, aka, english }) => ({
        term,
        en,
        anchor,
        ...(aka.length ? { aka } : {}),
        ...(english ? { english } : {}),
      })),
    })),
  );
}
