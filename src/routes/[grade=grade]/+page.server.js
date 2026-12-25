import { error } from '@sveltejs/kit';
import { bandOf } from '#lib/core/band.js';
import { errorPage } from '#lib/core/copy.vi.js';
import { gradeSummary } from '#lib/core/grade-summary.js';
import { SUBJECTS } from '#lib/core/subjects.js';
import { gradeNumber, gradeSlug } from '#lib/curriculum/index.js';
import { grades, gradeView } from '#lib/curriculum/index.server.js';
import { hubPath } from '#lib/dsa/lessons/paths.js';

/** @type {import('./$types').EntryGenerator} */
export function entries() {
  const numbers = new Set(SUBJECTS.flatMap((s) => grades(s.slug).map((g) => g.grade)));
  return [...numbers].map((n) => ({ grade: gradeSlug(n) }));
}

/**
 * The algorithm lessons are written for THPT students, so only those classes
 * link to them.
 * @type {import('./$types').PageServerLoad}
 */
export function load({ params }) {
  const subjects = SUBJECTS.flatMap((s) => {
    const view = gradeView(s.slug, params.grade);
    return view ? [gradeSummary(view)] : [];
  });
  if (!subjects.length) error(404, errorPage.notFound);
  const grade = gradeNumber(params.grade);
  return { grade, subjects, extension: bandOf(grade) === 'thpt' ? hubPath() : null };
}
