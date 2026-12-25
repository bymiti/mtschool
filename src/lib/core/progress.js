/**
 * What a viewer has done, read back for the hubs and the home page: solved
 * exercises per lesson and the lesson opened last. Storage is a convenience,
 * so nothing here throws; without it a page looks as it was prerendered. Read
 * it after mount only, or hydration would not match the prerendered HTML.
 */

import { lesson as lessonCopy } from './copy.vi.js';
import { defaultStorage, loadSolved } from './practice-state.js';
import { SUBJECTS } from './subjects.js';

/** @typedef {import('./practice-state.js').SimpleStorage} SimpleStorage */

export const progress = {
  done: 'Xong',
  /** @param {number} started @param {number} total */
  lessons: (started, total) => `${started}/${total} bài đã học`,
};

export const resume = {
  /** @param {string} title */
  label: (title) => `Học tiếp: ${title}`,
};

export const lessonNav = { label: 'Trong bài này' };

export const offlinePage = {
  title: 'Trang chưa tải được',
  body: 'Em đang mất mạng. Em kiểm tra kết nối rồi bấm “Thử lại” nhé.',
  retry: 'Thử lại',
};

/**
 * Solved exercises per lesson.
 * @param {Array<{ path: string, count: number }>} lessons `path` is the
 *   resolved lesson path, base included, which is the key practice is saved
 *   under; `count` is the lesson's number of exercises.
 * @param {SimpleStorage | null} [storage]
 * @returns {Record<string, number>} by `path`
 */
export function solvedCounts(lessons, storage = defaultStorage()) {
  return Object.fromEntries(
    lessons.map(({ path, count }) => [path, loadSolved(path, count, storage).length]),
  );
}

/**
 * How many lessons have at least one solved exercise.
 * @param {string[]} paths resolved lesson paths, base included
 * @param {SimpleStorage | null} [storage]
 */
export function startedCount(paths, storage = defaultStorage()) {
  const solved = solvedCounts(
    paths.map((path) => ({ path, count: Infinity })),
    storage,
  );
  return paths.filter((path) => solved[path] > 0).length;
}

/**
 * The mark of a lesson on its chapter hub; null when there is nothing to show.
 * @param {number} solved
 * @param {number} count
 * @returns {'doing' | 'done' | null}
 */
export function lessonMark(solved, count) {
  if (count <= 0 || solved <= 0) return null;
  return solved >= count ? 'done' : 'doing';
}

/** @typedef {{ path: string, title: string }} LastLesson `path` is root-relative, without the base. */

const LAST_LESSON = 'last-lesson:';

/**
 * @param {string} site The site's resolved root (`/mtschool/`): other sites on
 *   the same origin keep their own key.
 * @param {LastLesson} last
 * @param {SimpleStorage | null} [storage]
 */
export function saveLastLesson(site, { path, title }, storage = defaultStorage()) {
  try {
    storage?.setItem(LAST_LESSON + site, JSON.stringify({ path, title }));
  } catch {
    // Full or blocked storage: the home page simply has no resume card.
  }
}

/**
 * @param {string} site
 * @param {SimpleStorage | null} [storage]
 * @returns {LastLesson | null}
 */
export function loadLastLesson(site, storage = defaultStorage()) {
  try {
    const { path, title } = JSON.parse(storage?.getItem(LAST_LESSON + site) ?? '{}');
    if (typeof path !== 'string' || typeof title !== 'string' || !title) return null;
    return { path, title };
  } catch {
    return null;
  }
}

const LESSON_PATH = /^\/([a-z-]+)\/(lop-(?:1[0-2]|[1-9]))\/[a-z0-9-]+\/[a-z0-9-]+\/$/;

/**
 * The subject and grade a stored path names, or null when it does not have the
 * form of a textbook lesson's. The curriculum is
 * not in the browser, so a lesson renamed since then still passes, and its link
 * leads to the "not found" page.
 * @param {string} path root-relative, without the base
 * @returns {{ subject: string, grade: string } | null} slugs, `toan` and `lop-6`
 */
export function lessonPlace(path) {
  const [, subject, grade] = LESSON_PATH.exec(path) ?? [];
  return SUBJECTS.some((s) => s.slug === subject) ? { subject, grade } : null;
}

/**
 * Links to the parts of a lesson page that exist, in page order. The ids are
 * those of the headings in `lesson-page.svelte`.
 * @param {{ explore: boolean, examples: boolean, practice: boolean, takeaways: boolean }} has
 */
export function jumpLinks(has) {
  return /** @type {const} */ (['explore', 'examples', 'practice', 'takeaways'])
    .filter((id) => has[id])
    .map((id) => ({ id, label: lessonCopy[id] }));
}
