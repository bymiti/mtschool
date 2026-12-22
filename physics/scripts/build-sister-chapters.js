#!/usr/bin/env node
// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
/**
 * Khoa học tự nhiên of grades 6-9 is one book whose chapters are split over the
 * three science sites. This writes each site's `sister-chapters.json`: per grade,
 * the chapters the other two sites hold, which the grade hub links to.
 *
 *   node scripts/build-sister-chapters.js <mtphysics> <mtchemistry> <mtbiology>
 *   node scripts/build-sister-chapters.js --check <mtphysics> <mtchemistry> <mtbiology>
 *
 * The arguments are repo folders in any order; package.json `name` says which is
 * which. `--check` writes nothing: it reads the files already there. Both modes
 * exit 1 when a link names a chapter that its site's curriculum does not have.
 *
 * Some chapters are on two sites (the opening Bài 1, all of Chương I in grade 6).
 * A chapter whose lessons the site has itself is left out, and one that both
 * sister sites hold is listed once.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import * as prettier from 'prettier';

/** The sites that share the book, in the order a grade hub lists them. */
const SCIENCE_SITES = ['mtphysics', 'mtchemistry', 'mtbiology'];
const GRADES = [6, 7, 8, 9];
const CURRICULUM_DIR = 'src/lib/curriculum';
const OUT_FILE = `${CURRICULUM_DIR}/sister-chapters.json`;

/**
 * @typedef {{ title: string, slug: string, lessons: Array<{ title: string }> }} Chapter
 * @typedef {{ name: string, root: string, grades: Map<number, Chapter[]> }} Site
 * @typedef {{ title: string, lessons: string, path: string }} SisterChapter
 * @typedef {Record<string, Array<{ site: string, chapters: SisterChapter[] }>>} SisterChapters
 */

/** @param {string} message @param {number} [code] @returns {never} */
function die(message, code = 1) {
  console.error(`build-sister-chapters: ${message}`);
  process.exit(code);
}

/** @param {string} file */
function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    return die(`cannot read ${file}: ${/** @type {Error} */ (e).message}`);
  }
}

/** @param {string} root @returns {Site} */
function loadSite(root) {
  const { name } = readJson(path.join(root, 'package.json'));
  const grades = new Map(
    GRADES.map((g) => [
      g,
      /** @type {Chapter[]} */ (
        readJson(path.join(root, CURRICULUM_DIR, `lop-${g}.json`)).chapters
      ),
    ]),
  );
  return { name, root, grades };
}

/**
 * The numbers of a chapter's lessons in the book, from their "Bài N." labels.
 * @param {Chapter} chapter
 */
function lessonNumbers(chapter) {
  return chapter.lessons.flatMap((l) => {
    const m = /^Bài (\d+)\b/.exec(l.title);
    return m ? [Number(m[1])] : [];
  });
}

/**
 * "Bài 21-42", "Bài 1", or "Bài 1-3, 5" when the numbers have a gap.
 * @param {number[]} numbers
 */
function rangeLabel(numbers) {
  /** @type {Array<[number, number]>} */
  const runs = [];
  for (const n of [...numbers].sort((a, b) => a - b)) {
    const run = runs.at(-1);
    if (run && n <= run[1] + 1) run[1] = n;
    else runs.push([n, n]);
  }
  return `Bài ${runs.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(', ')}`;
}

/**
 * @param {Site} own
 * @param {Site[]} sites all science sites, in listing order
 * @returns {SisterChapters}
 */
function sisterChapters(own, sites) {
  /** @type {SisterChapters} */
  const out = {};
  for (const g of GRADES) {
    const listed = new Set((own.grades.get(g) ?? []).flatMap(lessonNumbers));
    const groups = [];
    for (const s of sites) {
      if (s === own) continue;
      /** @type {SisterChapter[]} */
      const chapters = [];
      for (const c of s.grades.get(g) ?? []) {
        const numbers = lessonNumbers(c);
        if (!numbers.length) die(`${s.name}/lop-${g}/${c.slug} has no "Bài N." lesson to list`);
        if (numbers.every((n) => listed.has(n))) continue;
        for (const n of numbers) listed.add(n);
        chapters.push({
          title: c.title,
          lessons: rangeLabel(numbers),
          path: `/lop-${g}/${c.slug}/`,
        });
      }
      if (chapters.length) groups.push({ site: s.name, chapters });
    }
    if (groups.length) out[g] = groups;
  }
  return out;
}

/**
 * The links of a site's data that lead to no chapter of the sister curriculum.
 * @param {SisterChapters} data
 * @param {Site[]} sites
 */
function missingTargets(data, sites) {
  const known = new Set(
    sites.flatMap((s) =>
      [...s.grades].flatMap(([g, chapters]) =>
        chapters.map((c) => `/${s.name}/lop-${g}/${c.slug}/`),
      ),
    ),
  );
  return Object.values(data)
    .flat()
    .flatMap((group) => group.chapters.map((c) => `/${group.site}${c.path}`))
    .filter((target) => !known.has(target));
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { check: { type: 'boolean', default: false } },
  });
  const found = positionals.map((root) => loadSite(path.resolve(root)));
  const sites = SCIENCE_SITES.flatMap((name) => found.filter((s) => s.name === name));
  if (
    found.length !== SCIENCE_SITES.length ||
    new Set(sites.map((s) => s.name)).size !== SCIENCE_SITES.length
  ) {
    die(`expected the repo folders of ${SCIENCE_SITES.join(', ')}, once each`, 2);
  }

  const outputs = sites.map((own) => {
    const file = path.join(own.root, OUT_FILE);
    return {
      own,
      file,
      data: values.check
        ? /** @type {SisterChapters} */ (readJson(file))
        : sisterChapters(own, sites),
    };
  });

  // Every site is checked before the first file is written.
  const missing = outputs.flatMap(({ own, data }) =>
    missingTargets(data, sites).map((target) => `${own.name} links to ${target}`),
  );
  if (missing.length) die(`no such chapter:\n  ${missing.join('\n  ')}`);

  for (const { own, file, data } of outputs) {
    const count = Object.values(data)
      .flat()
      .reduce((n, group) => n + group.chapters.length, 0);
    if (!values.check) {
      const config = await prettier.resolveConfig(file);
      writeFileSync(
        file,
        await prettier.format(JSON.stringify(data), { ...config, filepath: file }),
      );
    }
    console.log(`${own.name}: ${count} chapters on sister sites`);
  }
}

await main();
