#!/usr/bin/env node
/**
 * Reports the gzip size of the client JS and of the largest prerendered pages after
 * `npm run build`, and exits 1 when one of them is over its limit.
 *
 *   npm run size-report
 *
 * - Lesson chunks: client chunks that Vite built from a module in a lesson folder,
 *   `src/lib/lessons/<mon>/lop-N/<chuong>/<bai>/` (in practice `widget.svelte` and
 *   `*.widget.svelte`, with the lesson's own helpers folded in). Shared code they
 *   import, such as core visuals or the lazy KaTeX chunk behind `tex.svelte`, is not
 *   counted against a lesson. Over 30 KB gzip in all is a warning, one chunk over
 *   60 KB a failure.
 * - Widget maps: `src/lib/lessons/<mon>/widgets.js`, which a lesson page loads to find
 *   its widgets. Each must exist and stay within 40 KB.
 * - Page chunks: every route's own chunk, the app entry, and every chunk they import
 *   statically, directly or through other chunks, so everything a page loads up front.
 *   The limit is 40 KB. Chunks that only the algorithm extension
 *   (`src/routes/tin-hoc/chuyen-sau/`) loads may take 60 KB. Lazy chunks, KaTeX among
 *   them, are left out, and so is the hidden `/_gallery/` page, which loads every demo
 *   at once and which no page links to. The largest of each group are listed.
 * - Pages: each subject's glossary stays within 540 KB raw and 100 KB gzip, with all its
 *   `class="…"` attributes together within 40 KB. The glossary index and the search page
 *   stay within 100 KB gzip. A missing page is a failure.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { SUBJECTS } from '../src/lib/core/subjects.js';

const CLIENT_DIR = '.svelte-kit/output/client';
const MANIFEST = path.join(CLIENT_DIR, '.vite/manifest.json');
const LESSONS_DIR = 'src/lib/lessons';
const EXTENSION_ROUTES = 'src/routes/tin-hoc/chuyen-sau/';
const KB = 1024;
const CHUNK_LIMIT = 60 * KB;
const LESSON_BUDGET = 30 * KB;
const WIDGET_MAP_LIMIT = 40 * KB;
const PAGE_CHUNK_LIMIT = 40 * KB;
const EXTENSION_CHUNK_LIMIT = 60 * KB;
const CHUNKS_SHOWN = 5;

/** @typedef {{ raw?: number, gzip?: number, classes?: number }} PageLimits */

/** @type {Array<{ page: string, limits: PageLimits }>} */
const PAGES = [
  { page: 'build/tim-bai/index.html', limits: { gzip: 100 * KB } },
  { page: 'build/thuat-ngu/index.html', limits: { gzip: 100 * KB } },
  ...SUBJECTS.map(({ slug }) => ({
    page: `build/thuat-ngu/${slug}/index.html`,
    limits: { raw: 540 * KB, gzip: 100 * KB, classes: 40 * KB },
  })),
];

/** @typedef {{ file: string, src?: string, isEntry?: boolean, imports?: string[] }} ManifestEntry */
/** @typedef {Record<string, ManifestEntry>} Manifest */

/** @param {number} bytes */
const kb = (bytes) => `${(bytes / KB).toFixed(1)} KB`;

/** @param {string} file path inside the client output */
const gzipOf = (file) => gzipSync(readFileSync(path.join(CLIENT_DIR, file))).length;

/**
 * Prints one measured line, and returns 1 when it is over the limit, else 0.
 * @param {number} size
 * @param {number} limit
 * @param {string} what
 */
function check(size, limit, what) {
  const over = size > limit;
  console.log(`${over ? 'FAIL' : 'ok  '}  ${kb(size).padStart(9)}  ${what} (limit ${kb(limit)})`);
  return over ? 1 : 0;
}

/**
 * Prints each lesson's client JS, and returns how many lessons have a chunk over the limit.
 * @param {Manifest} manifest
 */
function lessonReport(manifest) {
  /** @type {Map<string, Array<{ src: string, file: string, gzip: number }>>} */
  const byLesson = new Map();
  for (const { src, file } of Object.values(manifest)) {
    if (!src?.startsWith(`${LESSONS_DIR}/`) || !file.endsWith('.js')) continue;
    // <mon>/lop-N/<chapter>/<lesson>, or <mon>/lop-N/<chapter>/_shared for chapter helpers.
    const parts = src.slice(LESSONS_DIR.length + 1).split('/');
    if (parts.length <= 4) continue; // <mon>/widgets.js, measured on its own
    const dir = parts.slice(0, 4).join('/');
    const chunks = byLesson.get(dir) ?? [];
    chunks.push({ src, file, gzip: gzipOf(file) });
    byLesson.set(dir, chunks);
  }
  if (byLesson.size === 0) {
    console.log('FAIL  found no lesson chunk in the manifest');
    return 1;
  }

  let failures = 0;
  let warnings = 0;
  const rows = [...byLesson.entries()]
    .map(([dir, chunks]) => ({ dir, chunks, total: chunks.reduce((n, c) => n + c.gzip, 0) }))
    .sort((a, b) => b.total - a.total);
  for (const { dir, chunks, total } of rows) {
    const over = chunks.filter((c) => c.gzip > CHUNK_LIMIT);
    const flag = over.length ? 'FAIL' : total > LESSON_BUDGET ? 'WARN' : 'ok  ';
    console.log(`${flag}  ${kb(total).padStart(9)}  ${dir}`);
    for (const c of over) {
      console.log(`        ${kb(c.gzip)} > ${kb(CHUNK_LIMIT)}: ${c.src} (${c.file})`);
    }
    if (over.length) failures += 1;
    else if (total > LESSON_BUDGET) warnings += 1;
  }
  console.log(
    `${rows.length} lesson(s) with client JS; ${warnings} over the ${kb(LESSON_BUDGET)} budget, ` +
      `${failures} with a chunk over ${kb(CHUNK_LIMIT)} gzip`,
  );
  return failures;
}

/**
 * Prints the widget map of every subject that has one, and returns how many fail.
 * @param {Manifest} manifest
 */
function widgetMapReport(manifest) {
  const maps = readdirSync(LESSONS_DIR)
    .map((mon) => `${LESSONS_DIR}/${mon}/widgets.js`)
    .filter((src) => existsSync(src));
  let failures = 0;
  for (const src of maps) {
    const entry = Object.values(manifest).find((e) => e.src === src);
    if (entry) {
      failures += check(gzipOf(entry.file), WIDGET_MAP_LIMIT, src);
    } else {
      console.log(`FAIL  ${src} has no chunk of its own in the manifest`);
      failures += 1;
    }
  }
  return failures;
}

/**
 * The file in `src/routes/` that a client entry was built for, or null for the
 * app entry. SvelteKit numbers the nodes, so the generated module is read for the
 * route file it exports.
 * @param {ManifestEntry} entry
 */
function routeFile(entry) {
  if (entry.src === undefined || !existsSync(entry.src)) return null;
  return /src\/routes\/[^'"]+/.exec(readFileSync(entry.src, 'utf8'))?.[0] ?? null;
}

/**
 * Prints the largest chunks of a group against its limit, and returns how many pass it.
 * @param {string} group
 * @param {Map<string, string>} chunks file to the name it is listed by
 * @param {number} limit
 */
function chunkReport(group, chunks, limit) {
  if (chunks.size === 0) {
    console.log(`FAIL  found no ${group} chunk in the manifest`);
    return 1;
  }
  const rows = [...chunks]
    .map(([file, name]) => ({ name, gzip: gzipOf(file) }))
    .sort((a, b) => b.gzip - a.gzip);
  const over = rows.filter((c) => c.gzip > limit).length;
  for (const { name, gzip } of rows.slice(0, Math.max(CHUNKS_SHOWN, over))) {
    check(gzip, limit, `${group} ${name}`);
  }
  console.log(`${rows.length} ${group} chunk(s); ${over} over ${kb(limit)} gzip`);
  return over;
}

/**
 * Prints the chunks that pages load up front, and returns how many are over their limit.
 * @param {Manifest} manifest
 */
function pageChunkReport(manifest) {
  /**
   * Adds an entry's own chunk and everything it imports statically.
   * @param {Map<string, string>} into
   * @param {ManifestEntry} entry
   * @param {string} name
   */
  const collect = (into, entry, name) => {
    if (into.has(entry.file)) return;
    into.set(entry.file, name);
    for (const key of entry.imports ?? []) collect(into, manifest[key], manifest[key].file);
  };

  /** @type {Map<string, string>} */
  const pages = new Map();
  /** @type {Map<string, string>} */
  const extension = new Map();
  for (const entry of Object.values(manifest)) {
    if (!entry.isEntry) continue;
    const route = routeFile(entry);
    if (route?.startsWith('src/routes/_gallery/')) continue;
    const name = route ? `${route} (${entry.file})` : entry.file;
    collect(route?.startsWith(EXTENSION_ROUTES) ? extension : pages, entry, name);
  }
  // A chunk that any other page loads too is held to the stricter limit.
  for (const file of pages.keys()) extension.delete(file);

  return (
    chunkReport('page', pages, PAGE_CHUNK_LIMIT) +
    chunkReport('extension', extension, EXTENSION_CHUNK_LIMIT)
  );
}

/** Prints the prerendered pages that have a budget, and returns how many limits they pass. */
function pageReport() {
  let failures = 0;
  for (const { page, limits } of PAGES) {
    if (!existsSync(page)) {
      console.log(`FAIL  ${page} is missing`);
      failures += 1;
      continue;
    }
    const html = readFileSync(page);
    let classes = 0;
    for (const m of html.toString('utf8').matchAll(/\sclass="[^"]*"/g)) {
      classes += Buffer.byteLength(m[0]);
    }
    const sizes = { raw: html.length, gzip: gzipSync(html).length, classes };
    for (const [name, limit] of Object.entries(limits)) {
      failures += check(sizes[/** @type {keyof typeof sizes} */ (name)], limit, `${page} ${name}`);
    }
  }
  return failures;
}

function main() {
  if (!existsSync(MANIFEST)) {
    console.error(`${MANIFEST} is missing; run npm run build first.`);
    process.exit(2);
  }
  /** @type {Manifest} */
  const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  const failures =
    lessonReport(manifest) + widgetMapReport(manifest) + pageChunkReport(manifest) + pageReport();
  if (failures > 0) process.exit(1);
}

main();
