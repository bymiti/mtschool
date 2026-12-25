import { t } from '#lib/i18n/index.js';
import { gradeNumber, gradeSlug, lessonPath } from '#lib/curriculum/index.js';
import { grades, lesson as findLesson, lessonStatus } from '#lib/curriculum/index.server.js';
import { KID_MAX_GRADE, bandOf } from './band.js';
import { fold } from './fold.js';
import { glossaryPath } from './glossary-search.js';
import { oldToneMarks } from './tone-marks.js';

export { fold };

/**
 * The "Thuật ngữ" glossary of the textbook subjects: one data file per grade,
 * `src/lib/glossary/<mon>/lop-<N>.js`, or several parts of one grade,
 * `lop-<N>.<part>.js`, each a default-exported array of entries. Only server code
 * (the glossary pages and lesson loads) imports this module, so glossary data
 * never ships in a client chunk. Subjects are given by slug.
 */

/** @typedef {import('#lib/curriculum/index.js').GradeKey} GradeKey */

/**
 * One glossary entry, as a data file writes it.
 * @typedef {object} GlossaryEntry
 * @property {string} id Kebab-case ASCII of the term, unique in its grade.
 * @property {string} term The Vietnamese term, lower case unless a proper name.
 * @property {string} en The standard English name, singular.
 * @property {string} def Plain text, one or two sentences, ending with a full stop.
 * @property {string} lesson `<chapter slug>/<lesson slug>` of the grade's lesson that defines it.
 * @property {string[]} [see] Related entries: an `id` of the same grade, `lop-N/<id>` of
 *   the same subject, or `<mon>/lop-N/<id>`.
 * @property {string[]} [aka] Other names, symbols or abbreviations, searchable.
 */

/**
 * One data file. `part` is set when the grade is split over several files.
 * @typedef {{ subject: string, grade: number, part?: string, entries: GlossaryEntry[] }} GlossaryFile
 */

/**
 * A link to another entry. `page` is the root-relative glossary page that holds
 * it, set only when that is another subject's page. `english` as in `GlossaryItem`.
 * @typedef {{ anchor: string, term: string, page?: string, english?: boolean }} SeeLink
 */

/**
 * An entry ready for the page, links resolved. It carries no search key: the
 * page derives one with `searchKey` (`glossary-search.js`), so the inline
 * hydration data holds each name once.
 * @typedef {object} GlossaryItem
 * @property {string} anchor The element id on the subject's glossary page.
 * @property {string} term
 * @property {string} en The name in the other language: English, or Vietnamese when `english`.
 * @property {boolean} [english] Set when `term` itself is English.
 * @property {string} def
 * @property {string[]} aka
 * @property {{ title: string, path: string }} lesson
 * @property {SeeLink[]} see
 */

/**
 * One section of a subject's glossary page. `id` is its element id.
 * @typedef {{ id: string, label: string, band: import('./band.js').Band, entries: GlossaryItem[] }} GlossarySection
 */

/** @typedef {{ anchor: string, term: string }} LessonTerm */

/** Longest definition, in characters; grades 1-5 get the shorter one. */
export const DEF_MAX = 240;
export const KID_DEF_MAX = 140;

/** Entries of a grade, all its files together: the floor is `max(MIN_TERMS, ⌈theory lessons ÷ 3⌉)`. */
export const MIN_TERMS = 8;
/** Entries of one file. */
export const MAX_TERMS = 60;
export const MAX_PER_LESSON = 4;

/** Keys an entry may have, with whether it must. */
const KEYS = { id: true, term: true, en: true, def: true, lesson: true, see: false, aka: false };

const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SEE_RE = /^(?:(?:([a-z]+(?:-[a-z]+)*)\/)?lop-(\d+)\/)?([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const FILE_RE = /\/([^/]+)\/lop-(\d+)(?:\.([a-z-]+))?\.js$/;

const collator = new Intl.Collator('vi');

const modules = /** @type {Record<string, GlossaryEntry[]>} */ (
  import.meta.glob('/src/lib/glossary/*/lop-*.js', { eager: true, import: 'default' })
);

/** Every glossary file on disk, by subject, then by ascending grade. */
export const glossaryFiles = /** @type {GlossaryFile[]} */ (
  Object.entries(modules)
    .map(([path, entries]) => {
      const [, subject, grade, part] = FILE_RE.exec(path) ?? [];
      return { subject, grade: Number(grade), part, entries };
    })
    .sort((a, b) => a.subject.localeCompare(b.subject) || a.grade - b.grade)
);

/**
 * @param {number} grade
 * @param {string} id
 */
export function anchorOf(grade, id) {
  return `lop-${grade}-${id}`;
}

/**
 * The entry a `see` reference points at, from an entry of `subject` and `grade`.
 * @param {string} subject
 * @param {number} grade
 * @param {string} ref
 * @returns {{ subject: string, grade: number, id: string } | null}
 */
export function parseSee(subject, grade, ref) {
  const m = SEE_RE.exec(ref);
  if (!m) return null;
  return { subject: m[1] ?? subject, grade: m[2] ? Number(m[2]) : grade, id: m[3] };
}

/**
 * Entries of one grade, its files joined.
 * @param {GlossaryFile[]} files
 * @param {string} subject
 * @param {number} grade
 */
function entriesOf(files, subject, grade) {
  return files.filter((f) => f.subject === subject && f.grade === grade).flatMap((f) => f.entries);
}

/** @param {GlossaryEntry[]} entries */
const sorted = (entries) => [...entries].sort((a, b) => collator.compare(a.term, b.term));

/**
 * The sections of a subject's page: one per grade that has entries, in grade
 * order, entries sorted alphabetically in Vietnamese. A grade without a section
 * has no `#lop-N` on the page, so nothing may link to it.
 * @param {string} subject
 * @param {GlossaryFile[]} [files]
 * @returns {GlossarySection[]}
 */
export function termsByGrade(subject, files = glossaryFiles) {
  return grades(subject).flatMap(({ grade }) => {
    const entries = entriesOf(files, subject, grade);
    if (!entries.length) return [];
    const id = gradeSlug(grade);
    return {
      id,
      label: t().grades[id],
      band: bandOf(grade),
      entries: sorted(entries).map((e) => {
        const [chapter, slug] = e.lesson.split('/');
        const l = findLesson(subject, grade, chapter, slug);
        return {
          anchor: anchorOf(grade, e.id),
          term: e.term,
          en: e.en,
          def: e.def,
          aka: e.aka ?? [],
          lesson: { title: l?.title ?? e.lesson, path: lessonPath(subject, grade, chapter, slug) },
          see: (e.see ?? []).flatMap((ref) => seeLink(files, subject, grade, ref)),
        };
      }),
    };
  });
}

/**
 * The link of one `see` reference, or nothing when it has no entry.
 * @param {GlossaryFile[]} files
 * @param {string} subject
 * @param {number} grade
 * @param {string} ref
 * @returns {SeeLink[]}
 */
function seeLink(files, subject, grade, ref) {
  const to = parseSee(subject, grade, ref);
  const target = to && entriesOf(files, to.subject, to.grade).find((e) => e.id === to.id);
  if (!to || !target) return [];
  const link = { anchor: anchorOf(to.grade, to.id), term: target.term };
  return [to.subject === subject ? link : { ...link, page: glossaryPath(to.subject) }];
}

/**
 * Entries a lesson defines, for its "Thuật ngữ trong bài" block.
 * @param {string} subject
 * @param {GradeKey} g
 * @param {string} chapter chapter slug
 * @param {string} lesson lesson slug
 * @param {GlossaryFile[]} [files]
 * @returns {LessonTerm[]}
 */
export function termsForLesson(subject, g, chapter, lesson, files = glossaryFiles) {
  const grade = gradeNumber(g);
  const entries = entriesOf(files, subject, grade);
  return sorted(entries.filter((e) => e.lesson === `${chapter}/${lesson}`)).map((e) => ({
    anchor: anchorOf(grade, e.id),
    term: e.term,
  }));
}

/** @param {unknown} v */
const isText = (v) => typeof v === 'string' && v.length > 0 && v === v.trim();

/**
 * What is wrong with a definition, or null.
 * @param {string} def
 * @param {string} term
 * @param {number} grade
 */
function defError(def, term, grade) {
  const max = grade <= KID_MAX_GRADE ? KID_DEF_MAX : DEF_MAX;
  if (def.length > max) return `def is ${def.length} characters, over ${max}`;
  if (!def.endsWith('.')) return 'def must end with a full stop';
  if (/[$\\]/.test(def)) return 'def must be plain text, without TeX';
  if (/<\/?[a-z!]/i.test(def) || /&[a-z#0-9]+;/i.test(def)) return 'def must not hold HTML';
  if (/\*\*|__|`|\[[^\]]*\]\(/.test(def)) return 'def must not hold Markdown';
  if (/\s{2,}/.test(def)) return 'def has a run of spaces';
  const sentences = def.split(/[.!?…]\s+(?=\p{Lu})/u).length;
  if (sentences > 2) return `def has ${sentences} sentences, at most 2`;
  if (fold(def).startsWith(fold(term))) return 'def must not open by repeating the term';
  return null;
}

/**
 * Every rule a subject's glossary files break, as `lop-N/<id>: message` lines
 * (`lop-N.<part>/<id>` for a grade in parts). Ids, terms and the entries per
 * lesson are counted over all parts of a grade. An empty grade is allowed (it is
 * not written yet); a written one must meet the per-grade count.
 * @param {string} subject
 * @param {GlossaryFile[]} [files] files of any subject; the others only answer `see`
 * @returns {string[]}
 */
export function glossaryErrors(subject, files = glossaryFiles) {
  /** @type {string[]} */
  const errors = [];
  const byGrade = new Map(
    grades(subject).map((g) => [
      g.grade,
      {
        theory: g.chapters.flatMap((c) => c.lessons).filter((l) => l.kind === 'theory').length,
        count: 0,
        ids: new Set(),
        terms: new Set(),
        /** @type {Map<string, number>} */
        perLesson: new Map(),
      },
    ]),
  );
  /** @type {Map<string, Array<{ grade: number, def: string }>>} */
  const defsByTerm = new Map();

  for (const { grade, part, entries } of files.filter((f) => f.subject === subject)) {
    const name = part ? `lop-${grade}.${part}` : `lop-${grade}`;
    const at = (/** @type {string} */ where, /** @type {string} */ msg) =>
      errors.push(`${name}${where ? `/${where}` : ''}: ${msg}`);
    const g = byGrade.get(grade);
    if (!g) {
      at('', 'this grade is not in the curriculum');
      continue;
    }
    if (!Array.isArray(entries)) {
      at('', 'the default export must be an array');
      continue;
    }

    const { ids, terms, perLesson } = g;
    g.count += entries.length;
    if (entries.length > MAX_TERMS) at('', `${entries.length} entries, at most ${MAX_TERMS}`);

    entries.forEach((e, i) => {
      const where = typeof e?.id === 'string' ? e.id : `#${i}`;
      if (!e || typeof e !== 'object') return at(where, 'entry must be an object');
      for (const key of Object.keys(e)) {
        if (!(key in KEYS)) at(where, `unknown key "${key}"`);
      }
      for (const [key, required] of Object.entries(KEYS)) {
        if (required && !isText(/** @type {any} */ (e)[key])) {
          at(where, `"${key}" must be a non-empty trimmed string`);
        }
      }
      for (const key of /** @type {const} */ (['see', 'aka'])) {
        const list = e[key];
        if (list !== undefined && (!Array.isArray(list) || !list.every(isText) || !list.length)) {
          at(where, `"${key}" must be a non-empty array of non-empty strings`);
        }
      }
      if (!isText(e.id) || !isText(e.term) || !isText(e.en)) return;
      if (!isText(e.def) || !isText(e.lesson)) return;

      if (!ID_RE.test(e.id)) at(where, 'id must be kebab-case ASCII');
      if (ids.has(e.id)) at(where, 'id is used twice in this grade');
      ids.add(e.id);

      const folded = fold(e.term);
      if (terms.has(folded)) at(where, `term "${e.term}" appears twice in this grade`);
      terms.add(folded);
      const sameTerm = defsByTerm.get(folded) ?? [];
      sameTerm.push({ grade, def: e.def });
      defsByTerm.set(folded, sameTerm);

      if (!/^[\x20-\x7e]+$/.test(e.en)) at(where, 'en must be ASCII');

      for (const [key, text] of /** @type {const} */ ([
        ['term', e.term],
        ['def', e.def],
        ...(e.aka ?? []).map((a) => /** @type {const} */ (['aka', a])),
      ])) {
        if (text.normalize('NFC') !== text) at(where, `${key} must be NFC`);
        const old = oldToneMarks(text);
        if (old.length) at(where, `${key} uses old-style tone marks: ${old.join(', ')}`);
      }
      const bad = defError(e.def, e.term, grade);
      if (bad) at(where, bad);

      const [chapter, slug, extra] = e.lesson.split('/');
      if (extra !== undefined || !slug || !findLesson(subject, grade, chapter, slug)) {
        at(where, `lesson "${e.lesson}" is not a lesson of ${subject}/lop-${grade}`);
      } else if (lessonStatus(subject, grade, chapter, slug) !== 'live') {
        at(where, `lesson "${e.lesson}" is not live`);
      }
      perLesson.set(e.lesson, (perLesson.get(e.lesson) ?? 0) + 1);

      for (const ref of e.see ?? []) {
        const to = parseSee(subject, grade, ref);
        if (!to) at(where, `see "${ref}" must be an id, lop-N/<id> or <mon>/lop-N/<id>`);
        else if (!seeLink(files, subject, grade, ref).length)
          at(where, `see "${ref}" has no entry`);
        else if (to.subject === subject && to.grade === grade && to.id === e.id) {
          at(where, 'see points at itself');
        }
      }
    });
  }

  for (const [grade, { theory, count, perLesson }] of byGrade) {
    for (const [ref, n] of perLesson) {
      if (n > MAX_PER_LESSON) {
        errors.push(`lop-${grade}: ${n} entries for ${ref}, at most ${MAX_PER_LESSON}`);
      }
    }
    const floor = Math.max(MIN_TERMS, Math.ceil(theory / 3));
    if (count > 0 && count < floor) {
      errors.push(`lop-${grade}: ${count} entries, at least ${floor}`);
    }
  }

  for (const list of defsByTerm.values()) {
    for (let i = 1; i < list.length; i++) {
      const twin = list.slice(0, i).find((d) => d.def === list[i].def);
      if (twin) {
        errors.push(
          `lop-${list[i].grade}: repeats the definition of lop-${twin.grade} word for word`,
        );
      }
    }
  }
  return errors;
}
