/**
 * The subjects of the site, in the order every list shows them, each with the
 * grades it covers. Client-safe: a page that only needs a name or a grade range
 * reads it here instead of the curriculum.
 */

/** @typedef {'toan'|'khoa-hoc-tu-nhien'|'vat-li'|'hoa-hoc'|'sinh-hoc'|'tin-hoc'} SubjectSlug */

/** @typedef {{ slug: SubjectSlug, name: string, from: number, to: number }} Subject */

/** @type {readonly Subject[]} */
export const SUBJECTS = [
  { slug: 'toan', name: 'Toán', from: 1, to: 12 },
  { slug: 'khoa-hoc-tu-nhien', name: 'Khoa học tự nhiên', from: 6, to: 9 },
  { slug: 'vat-li', name: 'Vật lí', from: 10, to: 12 },
  { slug: 'hoa-hoc', name: 'Hoá học', from: 10, to: 12 },
  { slug: 'sinh-hoc', name: 'Sinh học', from: 10, to: 12 },
  { slug: 'tin-hoc', name: 'Tin học', from: 3, to: 12 },
];

/**
 * The subject's name, or the slug itself when it names no subject.
 * @param {string} slug
 */
export function subjectName(slug) {
  return SUBJECTS.find((s) => s.slug === slug)?.name ?? slug;
}

/**
 * The subjects taught in a grade.
 * @param {number} n
 */
export function subjectsOfGrade(n) {
  return SUBJECTS.filter((s) => n >= s.from && n <= s.to);
}
