#!/usr/bin/env node
/**
 * Counts curriculum lessons that have no `content.vi.js` yet (stubs), per subject,
 * grade and chapter.
 *
 *   npm run stubs                               every subject, with a line per grade
 *   npm run stubs -- toan                       one subject, with a line per chapter
 *   npm run stubs -- toan/lop-6                 one grade
 *   npm run stubs -- toan/lop-6/<chuong-slug>   one chapter, listing its stub lessons
 *   npm run stubs -- --strict                   check the stubs against the allowed list
 *
 * `--strict` holds the scope to `scripts/allowed-stubs.json`, the sorted list of the
 * Tin học lessons still to write, and exits 1 when:
 *
 * - a lesson is a stub but not on the list;
 * - a listed lesson is written, or is no longer in the curriculum;
 * - a listed path is not a Tin học lesson.
 *
 * So the list can only shrink: writing a lesson means deleting its line. Nothing here
 * adds lines.
 *
 * The last line without `--strict` is always `<n> stub(s) of <m> lesson(s) in <scope>`,
 * so a batch check can read the count. An unknown scope exits 2.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { SUBJECTS } from '../src/lib/core/subjects.js';

const CURRICULUM_DIR = 'src/lib/curriculum';
const LESSONS_DIR = 'src/lib/lessons';
const ALLOWED_FILE = 'scripts/allowed-stubs.json';
const ALLOWED_PREFIX = 'tin-hoc/';

/**
 * @typedef {{ slug: string, title: string, kind: string }} LessonMeta
 * @typedef {{ slug: string, label: string, title: string, lessons: LessonMeta[] }} ChapterMeta
 * @typedef {{ grade: number, chapters: ChapterMeta[] }} GradeMeta
 */

/**
 * @typedef {object} LessonRow
 * @property {string} path `<mon>/lop-N/<chuong>/<bai>`
 * @property {string} kind
 * @property {boolean} live
 */

/**
 * Every lesson of the site: subjects in site order, grades ascending, lessons in book order.
 * @returns {LessonRow[]}
 */
function loadLessons() {
  return SUBJECTS.flatMap(({ slug: subject }) => {
    const dir = path.join(CURRICULUM_DIR, subject);
    return readdirSync(dir)
      .filter((f) => /^lop-\d+\.json$/.test(f))
      .map((f) => /** @type {GradeMeta} */ (JSON.parse(readFileSync(path.join(dir, f), 'utf8'))))
      .sort((a, b) => a.grade - b.grade)
      .flatMap((g) =>
        g.chapters.flatMap((c) =>
          c.lessons.map((l) => {
            const lesson = `${subject}/lop-${g.grade}/${c.slug}/${l.slug}`;
            const live = existsSync(path.join(LESSONS_DIR, lesson, 'content.vi.js'));
            return { path: lesson, kind: l.kind, live };
          }),
        ),
      );
  });
}

/**
 * Whether a lesson path lies in a scope; the empty scope holds everything.
 * @param {string} lesson
 * @param {string} scope
 */
const inScope = (lesson, scope) => scope === '' || lesson.startsWith(`${scope}/`);

/** @param {number} n @param {string} word */
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * Prints the live count of every group of lessons that shares its first `depth`
 * path parts, indented under the groups one level up when `parents` is set.
 * @param {LessonRow[]} rows
 * @param {number} depth
 * @param {boolean} parents
 */
function printGroups(rows, depth, parents) {
  const groups = Map.groupBy(rows, (r) => r.path.split('/').slice(0, depth).join('/'));
  for (const [group, lessons] of groups) {
    const live = lessons.filter((r) => r.live).length;
    console.log(`${group}  ${live}/${lessons.length} live, ${lessons.length - live} stubs`);
    if (!parents) continue;
    for (const [child, part] of Map.groupBy(lessons, (r) =>
      r.path
        .split('/')
        .slice(0, depth + 1)
        .join('/'),
    )) {
      console.log(`  ${child}  ${part.filter((r) => r.live).length}/${part.length} live`);
    }
  }
}

/**
 * What stands between the stubs in scope and the allowed list, one line each.
 * @param {LessonRow[]} rows the lessons in scope
 * @param {string[]} allowed the listed paths in scope
 */
function strictProblems(rows, allowed) {
  const listed = new Set(allowed);
  const lessons = new Map(rows.map((r) => [r.path, r]));
  return [
    ...rows
      .filter((r) => !r.live && !listed.has(r.path))
      .map((r) => `${r.path} has no content.vi.js and is not on the list`),
    ...allowed.flatMap((p) => {
      if (!p.startsWith(ALLOWED_PREFIX))
        return [`${p} is listed, but only ${ALLOWED_PREFIX} lessons may be stubs`];
      const lesson = lessons.get(p);
      if (!lesson) return [`${p} is listed, but not in the curriculum: remove its line`];
      return lesson.live ? [`${p} is written: remove its line`] : [];
    }),
  ];
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { strict: { type: 'boolean', default: false } },
  });
  if (positionals.length > 1) {
    console.error('usage: npm run stubs -- [<mon>[/lop-N[/<chuong-slug>]]] [--strict]');
    process.exit(2);
  }
  const scope = (positionals[0] ?? '').replace(/^\/+|\/+$/g, '');
  const depth = scope === '' ? 0 : scope.split('/').length;
  const rows = loadLessons().filter((r) => inScope(r.path, scope));
  if (depth > 3 || rows.length === 0) {
    console.error(`No subject, grade or chapter "${scope}" in ${CURRICULUM_DIR}.`);
    process.exit(2);
  }

  const stubs = rows.filter((r) => !r.live);
  if (depth === 3) {
    printGroups(rows, 3, false);
    for (const r of stubs) console.log(`  stub  ${r.path.split('/')[3]} (${r.kind})`);
  } else {
    printGroups(rows, depth === 0 ? 1 : 2, true);
  }
  console.log(
    `${plural(stubs.length, 'stub')} of ${plural(rows.length, 'lesson')} in ${scope || 'all subjects'}`,
  );
  if (!values.strict) return;

  /** @type {string[]} */
  const allowed = JSON.parse(readFileSync(ALLOWED_FILE, 'utf8'));
  const problems = strictProblems(
    rows,
    allowed.filter((p) => inScope(p, scope)),
  );
  for (const problem of problems) console.error(`FAIL  ${problem}`);
  if (problems.length > 0) {
    console.error(`${plural(problems.length, 'problem')} with ${ALLOWED_FILE}`);
    process.exit(1);
  }
  console.log(`Every stub in scope is on ${ALLOWED_FILE}.`);
}

main();
