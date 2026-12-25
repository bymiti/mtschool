/**
 * The size of one grade of a subject, as its card shows it.
 * @typedef {object} GradeSummary
 * @property {string} subject
 * @property {number} grade
 * @property {number} chapters
 * @property {number} lessons
 * @property {number} live how many of the lessons are written
 */

/**
 * @param {import('#lib/curriculum/index.js').GradeView} view
 * @returns {GradeSummary}
 */
export function gradeSummary({ subject, grade, chapters }) {
  return {
    subject,
    grade,
    chapters: chapters.length,
    lessons: chapters.reduce((n, c) => n + c.lessons.length, 0),
    live: chapters.reduce((n, c) => n + c.live, 0),
  };
}
