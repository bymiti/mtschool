#!/usr/bin/env node
// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
/**
 * Reports the gzip size of every lesson's client JS, of the largest shared
 * chunks and of the prerendered "Thuật ngữ" page after `npm run build`, and
 * exits 1 when a lesson or shared chunk is over its limit or the glossary page
 * passes its budget.
 *
 *   npm run size-report
 *
 * A lesson chunk is a client chunk that Vite built from a module under
 * `src/lib/lessons/` (in practice `widget.svelte` and `*.widget.svelte`, with the
 * lesson's own helpers folded in). Shared code they import, such as core visuals
 * or the lazy KaTeX chunk behind `tex.svelte`, is not counted against a lesson.
 *
 * A shared chunk is one that pages load up front: a chunk that a route or the app
 * entry imports statically, directly or through other chunks. Lazy chunks, KaTeX
 * among them, are left out, and so is the hidden `/_gallery/` page, which loads
 * every demo at once and which no page links to. The three largest are listed.
 *
 * Budgets: a lesson's chunks should total 30 KB gzip or less (a warning), and no
 * single lesson chunk may pass 60 KB gzip (a failure). No shared chunk may pass
 * 40 KB gzip (a failure). `build/thuat-ngu/index.html` must exist and stay within 540 KB raw and 100 KB gzip, with all its
 * `class="…"` attributes together within 40 KB (each a failure).
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const CLIENT_DIR = '.svelte-kit/output/client';
const MANIFEST = path.join(CLIENT_DIR, '.vite/manifest.json');
const LESSON_PREFIX = 'src/lib/lessons/';
const CHUNK_LIMIT = 60 * 1024;
const LESSON_BUDGET = 30 * 1024;
const SHARED_LIMIT = 40 * 1024;
const SHARED_SHOWN = 3;
const GLOSSARY_PAGE = 'build/thuat-ngu/index.html';
const GLOSSARY_LIMITS = { raw: 540 * 1024, gzip: 100 * 1024, classes: 40 * 1024 };

/** @typedef {{ file: string, src?: string, isEntry?: boolean, imports?: string[] }} ManifestEntry */

/** @param {number} bytes */
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

/**
 * Prints the glossary page's raw, gzip and class-attribute bytes against their
 * limits, and returns how many limits it passes (1 when the page is missing).
 */
function glossaryReport() {
  if (!existsSync(GLOSSARY_PAGE)) {
    console.log(`FAIL  ${GLOSSARY_PAGE} is missing`);
    return 1;
  }
  const html = readFileSync(GLOSSARY_PAGE);
  let classes = 0;
  for (const m of html.toString('utf8').matchAll(/\sclass="[^"]*"/g)) {
    classes += Buffer.byteLength(m[0]);
  }
  const sizes = { raw: html.length, gzip: gzipSync(html).length, classes };
  let over = 0;
  for (const [name, limit] of Object.entries(GLOSSARY_LIMITS)) {
    const size = sizes[/** @type {keyof typeof sizes} */ (name)];
    const flag = size > limit ? 'FAIL' : 'ok  ';
    if (size > limit) over += 1;
    console.log(`${flag}  ${kb(size).padStart(9)}  ${GLOSSARY_PAGE} ${name} (limit ${kb(limit)})`);
  }
  return over;
}

/**
 * Whether a client entry is the node of the hidden gallery page. SvelteKit
 * numbers the nodes, so the generated module is read for the route it exports.
 * @param {ManifestEntry} entry
 */
const isGallery = (entry) =>
  entry.src !== undefined &&
  existsSync(entry.src) &&
  readFileSync(entry.src, 'utf8').includes('src/routes/_gallery/+page.svelte');

/**
 * Prints the largest shared chunks against the limit, and returns how many pass it.
 * @param {Record<string, ManifestEntry>} manifest
 */
function sharedReport(manifest) {
  /** @type {Set<string>} */
  const shared = new Set();
  /** @param {ManifestEntry} entry */
  const collect = (entry) => {
    for (const key of entry.imports ?? []) {
      if (shared.has(key)) continue;
      shared.add(key);
      collect(manifest[key]);
    }
  };
  for (const entry of Object.values(manifest))
    if (entry.isEntry && !isGallery(entry)) collect(entry);
  if (shared.size === 0) {
    console.log('FAIL  found no shared chunk in the manifest');
    return 1;
  }

  const chunks = [...shared]
    .map((key) => manifest[key].file)
    .map((file) => ({ file, gzip: gzipSync(readFileSync(path.join(CLIENT_DIR, file))).length }))
    .sort((a, b) => b.gzip - a.gzip);
  const over = chunks.filter((c) => c.gzip > SHARED_LIMIT);
  for (const { file, gzip } of chunks.slice(0, Math.max(SHARED_SHOWN, over.length))) {
    const flag = gzip > SHARED_LIMIT ? 'FAIL' : 'ok  ';
    console.log(`${flag}  ${kb(gzip).padStart(9)}  shared ${file} (limit ${kb(SHARED_LIMIT)})`);
  }
  return over.length;
}

function main() {
  if (!existsSync(MANIFEST)) {
    console.error(`${MANIFEST} is missing; run npm run build first.`);
    process.exit(2);
  }
  /** @type {Record<string, ManifestEntry>} */
  const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));

  /** @type {Map<string, Array<{ src: string, file: string, gzip: number }>>} */
  const byLesson = new Map();
  for (const entry of Object.values(manifest)) {
    if (!entry.src?.startsWith(LESSON_PREFIX) || !entry.file.endsWith('.js')) continue;
    // lop-N/<chapter>/<lesson>, or lop-N/<chapter>/_shared for chapter helpers.
    const dir = entry.src.slice(LESSON_PREFIX.length).split('/').slice(0, 3).join('/');
    const gzip = gzipSync(readFileSync(path.join(CLIENT_DIR, entry.file))).length;
    const chunks = byLesson.get(dir) ?? [];
    chunks.push({ src: entry.src, file: entry.file, gzip });
    byLesson.set(dir, chunks);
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
  const sharedFailures = sharedReport(manifest);
  const glossaryFailures = glossaryReport();
  if (failures > 0 || sharedFailures > 0 || glossaryFailures > 0) process.exit(1);
}

main();
