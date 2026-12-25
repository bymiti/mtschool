import { t } from '#lib/i18n/index.js';
import {
  chapterPath,
  classPath,
  gradePath,
  gradeSlug,
  lessonPath,
  subjectPath,
} from '#lib/curriculum/index.js';
import { nav } from './copy.vi.js';
import { SUBJECTS, subjectName } from './subjects.js';

/**
 * Breadcrumb trail home → subject → grade → chapter → lesson, as deep as given.
 * @param {string} subject subject slug
 * @param {{ grade: number }} [grade]
 * @param {{ slug: string, title: string }} [chapter]
 * @param {{ slug: string, title: string }} [lesson]
 * @returns {Array<{ label: string, href: string }>}
 */
export function crumbs(subject, grade, chapter, lesson) {
  const items = [
    { label: nav.home, href: '/' },
    { label: subjectName(subject), href: subjectPath(subject) },
  ];
  if (!grade) return items;
  const n = grade.grade;
  items.push({ label: t().grades[gradeSlug(n)], href: gradePath(subject, n) });
  if (chapter) items.push({ label: chapter.title, href: chapterPath(subject, n, chapter.slug) });
  if (chapter && lesson) {
    items.push({ label: lesson.title, href: lessonPath(subject, n, chapter.slug, lesson.slug) });
  }
  return items;
}

/**
 * The hub nearest to an address that has no page: the grade of its subject, or
 * the class page when the address names no subject taught in that grade.
 * @param {string} pathname with or without the site's base
 * @returns {{ grade: number, path: string } | null} null when it names no grade
 */
export function nearestGrade(pathname) {
  const m = /(?:\/([a-z-]+))?\/lop-(1[0-2]|[1-9])(?:\/|$)/.exec(pathname);
  if (!m) return null;
  const grade = Number(m[2]);
  const subject = SUBJECTS.find((s) => s.slug === m[1] && grade >= s.from && grade <= s.to);
  return { grade, path: subject ? gradePath(subject.slug, grade) : classPath(grade) };
}
