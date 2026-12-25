import { fold, searchFold } from './fold.js';

/**
 * Search on the "Thuật ngữ" pages. A page gets entries without a search key
 * (it would double the inline hydration data), so the client derives it here,
 * once per entry. Client-safe: no glossary data.
 */

/** @typedef {{ term: string, en: string, aka?: string[] }} Searchable */

/**
 * A term in the index of all subjects: what search reads and where its entry
 * is, without the definition. `en` and `english` as in `GlossaryItem`.
 * @typedef {{ term: string, en: string, anchor: string, aka?: string[], english?: boolean }} IndexTerm
 */

/**
 * One section of a subject's glossary page, in the index of all subjects.
 * @typedef {{ subject: string, label: string, terms: IndexTerm[] }} IndexSection
 */

/** @typedef {IndexTerm & { subject: string, label: string, path: string, key: string, names: string[] }} IndexRow */

/**
 * The glossary page of one subject.
 * @param {string} subject subject slug
 */
export function glossaryPath(subject) {
  return `/thuat-ngu/${subject}/`;
}

/**
 * Term, English name and other names of an entry, folded for search.
 * @param {Searchable} e
 */
export function searchKey(e) {
  return searchFold([e.term, e.en, ...(e.aka ?? [])].join(' | '));
}

/**
 * Whether the English name says something the term does not, so the page shows it.
 * @param {{ term: string, en: string }} e
 */
export function showsEnglish(e) {
  return fold(e.en) !== fold(e.term);
}

/**
 * The sections with only the entries whose key holds `needle`, dropping empty
 * ones; all sections for an empty needle.
 * @template {{ anchor: string }} E
 * @template {{ entries: E[] }} S
 * @param {S[]} sections
 * @param {Map<string, string>} keys search key by entry anchor, from `searchKey`
 * @param {string} needle the query after `searchFold`
 * @returns {S[]}
 */
export function filterSections(sections, keys, needle) {
  if (!needle) return sections;
  return sections
    .map((s) => ({ ...s, entries: s.entries.filter((e) => keys.get(e.anchor)?.includes(needle)) }))
    .filter((s) => s.entries.length > 0);
}

/**
 * The index flattened to one row per term, with its page link and folded names.
 * @param {IndexSection[]} index
 * @returns {IndexRow[]}
 */
export function indexRows(index) {
  return index.flatMap(({ subject, label, terms }) =>
    terms.map((e) => ({
      ...e,
      subject,
      label,
      path: `${glossaryPath(subject)}#${e.anchor}`,
      key: searchKey(e),
      names: [e.term, e.en, ...(e.aka ?? [])].map(searchFold),
    })),
  );
}

/**
 * Rows whose names hold the query: a whole name first, then a name that starts
 * with it, then the rest, each group in index order. No rows for an empty query.
 * @param {IndexRow[]} rows
 * @param {string} query as typed
 * @returns {IndexRow[]}
 */
export function searchTerms(rows, query) {
  const needle = searchFold(query);
  if (!needle) return [];
  /** @param {IndexRow} r */
  const rank = ({ names }) =>
    names.includes(needle) ? 0 : names.some((n) => n.startsWith(needle)) ? 1 : 2;
  return rows
    .filter((r) => r.key.includes(needle))
    .map((row) => ({ row, rank: rank(row) }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ row }) => row);
}
