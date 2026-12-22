// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { render } from 'svelte/server';
import { afterAll, describe, it, expect, vi } from 'vitest';
import { grades, lessonPath, lessonStatus, strands } from '#lib/curriculum/index.js';
import { legacyRedirects } from '#lib/curriculum/legacy-redirects.js';
import * as gradeRoute from './[grade=grade]/+page.js';
import * as chapterRoute from './[grade=grade]/[chapter]/+page.js';
import * as chapterServer from './[grade=grade]/[chapter]/+page.server.js';
import * as lessonServer from './[grade=grade]/[chapter]/[lesson]/+page.server.js';
import * as lessonRoute from './[grade=grade]/[chapter]/[lesson]/+page.js';
import * as strandRoute from './[strand=strand]/+page.js';
import * as legacyRoute from './[strand=strand]/[slug]/+page.js';
import * as glossaryServer from './thuat-ngu/+page.server.js';
import * as searchServer from './tim-bai/+page.server.js';
import { site } from '#lib/i18n/site.vi.js';
import { lessonRows, searchLessons } from '#lib/core/lesson-search.js';
import LessonSearchPage from '#lib/core/lesson-search-page.svelte';
import SisterChapters from '#lib/core/sister-chapters.svelte';
import SiteShell from '#lib/core/site-shell.svelte';
import { SUBJECT_SITES } from '#lib/core/sister-sites.js';
import ownSisterChapters from '#lib/curriculum/sister-chapters.json';
import { grade as matchGrade } from '../params/grade.js';
import { strand as matchStrand } from '../params/strand.js';

/** A curriculum lesson that can never have a content file. */
const UNWRITTEN = vi.hoisted(() => ({
  grade: 'lop-0',
  chapter: 'chuong-chua-soan',
  lesson: 'bai-chua-soan',
}));

vi.mock('#lib/curriculum/index.js', async (importOriginal) => {
  const actual = /** @type {typeof import('#lib/curriculum/index.js')} */ (await importOriginal());
  return {
    ...actual,
    /** @type {typeof actual.lesson} */
    lesson: (g, c, b) =>
      g === UNWRITTEN.grade && c === UNWRITTEN.chapter && b === UNWRITTEN.lesson
        ? /** @type {any} */ ({ slug: b, keyIdeas: ['Ý chính'], interactiveIdea: 'Kéo thử.' })
        : actual.lesson(g, c, b),
  };
});

vi.mock('$app/paths', () => ({ resolve: (/** @type {string} */ p) => `/base${p}` }));

/**
 * Calls a load function with only the fields these routes read.
 * @param {Function} load
 * @param {Record<string, string>} params
 * @param {unknown} [data]
 */
const run = (load, params, data = null) => load(/** @type {any} */ ({ params, data }));

/**
 * @param {() => unknown} fn
 * @returns {number | undefined} the HTTP status of the thrown SvelteKit error
 */
function statusOf(fn) {
  try {
    fn();
  } catch (e) {
    return /** @type {{ status?: number }} */ (e).status;
  }
  return undefined;
}

const allLessons = grades().flatMap((g) =>
  g.chapters.flatMap((c) => c.lessons.map((l) => ({ g, c, l }))),
);
const chapterCount = grades().reduce((n, g) => n + g.chapters.length, 0);

describe('prerender entries', () => {
  it('generates every grade, chapter, lesson, strand and legacy path', () => {
    expect(gradeRoute.entries()).toHaveLength(grades().length);
    expect(chapterRoute.entries()).toHaveLength(chapterCount);
    expect(lessonServer.entries()).toHaveLength(allLessons.length);
    expect(strandRoute.entries()).toHaveLength(strands().length);
    expect(legacyRoute.entries()).toHaveLength(legacyRedirects.length);
  });

  it('produces params the route matchers accept', async () => {
    for (const e of [...(await gradeRoute.entries()), ...(await chapterRoute.entries())]) {
      expect(matchGrade(e.grade), e.grade).toBe(e.grade);
    }
    for (const e of [...(await strandRoute.entries()), ...(await legacyRoute.entries())]) {
      expect(matchStrand(e.strand), e.strand).toBe(e.strand);
    }
  });

  it('generates each lesson path once', async () => {
    const paths = (await lessonServer.entries()).map((e) =>
      lessonPath(e.grade, e.chapter, e.lesson),
    );
    expect(new Set(paths).size).toBe(paths.length);
  });
});

describe('hub loads', () => {
  it('resolves a grade and its chapters, and 404s on unknown slugs', () => {
    const g = grades()[0];
    const c = g.chapters[0];
    const slug = `lop-${g.grade}`;
    expect(run(gradeRoute.load, { grade: slug })).toEqual({ grade: g });
    expect(run(chapterRoute.load, { grade: slug, chapter: c.slug })).toEqual({
      grade: g,
      chapter: c,
    });
    expect(statusOf(() => run(chapterRoute.load, { grade: slug, chapter: 'missing' }))).toBe(404);
  });

  it('counts the exercises of every written lesson for its chapter hub', async () => {
    const written = allLessons.find(
      ({ g, c, l }) => lessonStatus(g.grade, c.slug, l.slug) === 'live',
    );
    if (!written) return;
    const params = { grade: `lop-${written.g.grade}`, chapter: written.c.slug };
    const data = run(chapterServer.load, params);
    const lesson = run(lessonServer.load, { ...params, lesson: written.l.slug });
    expect(data.practiceCounts[written.l.slug]).toBe(lesson.content.practice.length);
    expect(run(chapterRoute.load, params, data)).toEqual({
      grade: written.g,
      chapter: written.c,
      ...data,
    });
    expect(statusOf(() => run(chapterServer.load, { ...params, chapter: 'missing' }))).toBe(404);
  });

  it('resolves every strand', () => {
    for (const s of strands()) {
      const out = /** @type {{ strand: { slug: string } }} */ (
        run(strandRoute.load, { strand: s.slug })
      );
      expect(out.strand.slug).toBe(s.slug);
    }
  });
});

describe('lesson loads', () => {
  const { g, c, l } = allLessons[0];
  const params = { grade: `lop-${g.grade}`, chapter: c.slug, lesson: l.slug };

  it('returns null content for an unwritten lesson and 404s outside the curriculum', () => {
    expect(run(lessonServer.load, UNWRITTEN)).toEqual({
      content: null,
      plan: { ideas: ['Ý chính'], preview: 'Kéo thử.' },
      terms: [],
    });
    expect(statusOf(() => run(lessonServer.load, { ...params, lesson: 'missing' }))).toBe(404);
  });

  it('adds curriculum context and prev/next on the client side', async () => {
    const out = await run(lessonRoute.load, params, { content: null });
    expect(out).toMatchObject({ grade: g, chapter: c, lesson: l, content: null, widget: null });
    expect(out.prev).toBeNull();
    expect(out.next?.lesson).toBe(c.lessons[1]);
  });
});

describe('glossary page', () => {
  it('owns /thuat-ngu/: no strand or chapter takes the slug', () => {
    expect(matchStrand('thuat-ngu')).toBeUndefined();
    expect(strands().map((s) => s.slug)).not.toContain('thuat-ngu');
    for (const g of grades()) {
      expect(g.chapters.map((c) => c.slug)).not.toContain('thuat-ngu');
    }
  });

  it('loads one section per curriculum grade', () => {
    const out = /** @type {{ sections: Array<{ grade: number }> }} */ (
      run(glossaryServer.load, {})
    );
    expect(out.sections.map((s) => s.grade)).toEqual(grades().map((g) => g.grade));
  });
});

describe('lesson search page', () => {
  const out = /** @type {{ index: import('#lib/core/lesson-search.js').IndexGrade[] }} */ (
    run(searchServer.load, {})
  );

  it('owns /tim-bai/: no strand takes the slug', () => {
    expect(matchStrand('tim-bai')).toBeUndefined();
    expect(strands().map((s) => s.slug)).not.toContain('tim-bai');
  });

  it('indexes every lesson under its own path', () => {
    expect(lessonRows(out.index).map((r) => r.path)).toEqual(
      allLessons.map(({ g, c, l }) => lessonPath(g.grade, c.slug, l.slug)),
    );
  });

  it('prerenders the field with a hint and no result', () => {
    const { body } = render(LessonSearchPage, { props: { index: out.index } });
    expect(body).toContain('type="search"');
    const rows = lessonRows(out.index);
    const example = /ví dụ (?:"|&quot;)(.+?)(?:"|&quot;)/.exec(body)?.[1] ?? '';
    expect(searchLessons(rows, example)).not.toEqual([]);
    for (const { l } of allLessons.slice(0, 5)) expect(body).not.toContain(l.slug);
  });
});

describe('links to the sister sites', () => {
  /** @param {string} html @returns {string[]} the hrefs of the `rel="external"` links */
  const external = (html) =>
    [...html.matchAll(/<a\b[^>]*>/g)]
      .map(([tag]) => tag)
      .filter((tag) => tag.includes('rel="external"'))
      .map((tag) => /href="([^"]*)"/.exec(tag)?.[1] ?? '');

  it('puts the other four subjects in the footer, outside the base path', () => {
    const { body } = render(SiteShell, { props: { children: /** @type {any} */ (() => {}) } });
    const others = SUBJECT_SITES.filter((s) => s.site !== site.title);
    expect(others).toHaveLength(4);
    expect(external(body)).toEqual(others.map((s) => `/${s.site}/`));
    for (const s of others) expect(body).toContain(s.subject);
  });

  it('lists the chapters of the shared book with their lesson ranges', () => {
    const data = {
      7: [
        {
          site: 'mtbiology',
          chapters: [{ title: 'Cảm ứng', lessons: 'Bài 33-35', path: '/lop-7/cam-ung/' }],
        },
      ],
    };
    const { body } = render(SisterChapters, { props: { grade: 7, data } });
    expect(body).toContain('Các chương khác của sách Khoa học tự nhiên 7');
    expect(body).toContain('Sinh học');
    expect(body).toContain('Cảm ứng');
    expect(body).toContain('Bài 33-35');
    expect(external(body)).toEqual(['/mtbiology/lop-7/cam-ung/']);
  });

  it('renders nothing for a grade without an entry', () => {
    const { body } = render(SisterChapters, { props: { grade: 7, data: {} } });
    expect(body.replace(/<!--.*?-->/g, '').trim()).toBe('');
  });

  it("never points this site's own data at itself or at an unknown site", () => {
    const names = SUBJECT_SITES.map((s) => s.site).filter((name) => name !== site.title);
    const groups = /** @type {Array<{ site: string, chapters: Array<{ path: string }> }>} */ (
      Object.values(ownSisterChapters).flat()
    );
    for (const g of groups) {
      expect(names).toContain(g.site);
      for (const c of g.chapters) expect(c.path).toMatch(/^\/lop-\d+\/[a-z0-9-]+\/$/);
    }
  });
});

describe('build-sister-chapters script', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'sister-chapters-'));
  afterAll(() => rmSync(root, { recursive: true, force: true }));

  /** @param {string} slug @param {number} from @param {number} [to] */
  const chapter = (slug, from, to = from) => ({
    slug,
    title: `Chương ${slug}`,
    lessons: Array.from({ length: to - from + 1 }, (_, i) => ({ title: `Bài ${from + i}. X` })),
  });
  /** @type {Record<string, ReturnType<typeof chapter>[]>} */
  const grade7 = {
    mtphysics: [chapter('mo-dau', 1), chapter('toc-do', 8, 11)],
    mtchemistry: [chapter('bai-mo-dau', 1), chapter('nguyen-tu', 2, 7)],
    mtbiology: [chapter('cam-ung', 33, 35)],
  };
  const repos = Object.keys(grade7).map((name) => path.join(root, name));
  /** @param {string} name */
  const outFile = (name) => path.join(root, name, 'src/lib/curriculum/sister-chapters.json');
  for (const [name, chapters] of Object.entries(grade7)) {
    const dir = path.join(root, name, 'src/lib/curriculum');
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(root, name, 'package.json'), JSON.stringify({ name }));
    for (const g of [6, 7, 8, 9]) {
      const body = { grade: g, chapters: g === 7 ? chapters : [] };
      writeFileSync(path.join(dir, `lop-${g}.json`), JSON.stringify(body));
    }
  }

  /** @param {string[]} args */
  const generate = (...args) => {
    try {
      const script = path.resolve('scripts/build-sister-chapters.js');
      execFileSync(process.execPath, [script, ...args], { stdio: 'pipe' });
      return { status: 0, stderr: '' };
    } catch (e) {
      const { status, stderr } = /** @type {{ status: number, stderr: Buffer }} */ (e);
      return { status, stderr: String(stderr) };
    }
  };
  /** @param {string} name */
  const written = (name) => JSON.parse(readFileSync(outFile(name), 'utf8'));

  it('lists what the site lacks, and a chapter held by both sister sites once', () => {
    expect(generate(...repos)).toEqual({ status: 0, stderr: '' });
    expect(written('mtphysics')).toEqual({
      7: [
        {
          site: 'mtchemistry',
          chapters: [{ title: 'Chương nguyen-tu', lessons: 'Bài 2-7', path: '/lop-7/nguyen-tu/' }],
        },
        {
          site: 'mtbiology',
          chapters: [{ title: 'Chương cam-ung', lessons: 'Bài 33-35', path: '/lop-7/cam-ung/' }],
        },
      ],
    });
    expect(
      written('mtbiology')[7].flatMap((/** @type {any} */ s) =>
        s.chapters.map((/** @type {any} */ c) => `${s.site}: ${c.lessons}`),
      ),
    ).toEqual(['mtphysics: Bài 1', 'mtphysics: Bài 8-11', 'mtchemistry: Bài 2-7']);
  });

  it('fails when a link names a chapter its site does not have', () => {
    expect(generate('--check', ...repos).status).toBe(0);
    const data = written('mtphysics');
    data[7][1].chapters[0].path = '/lop-7/doi-ten/';
    writeFileSync(outFile('mtphysics'), JSON.stringify(data));
    const out = generate('--check', ...repos);
    expect(out.status).toBe(1);
    expect(out.stderr).toContain('mtphysics links to /mtbiology/lop-7/doi-ten/');
  });

  it('needs all three science sites', () => {
    expect(generate(repos[0], repos[1]).status).toBe(2);
    expect(generate(repos[0], repos[1], repos[1]).status).toBe(2);
  });
});

describe('legacy redirects', () => {
  it('sends every old lesson URL to its new path, without client script', () => {
    expect(legacyRoute.csr).toBe(false);
    for (const r of legacyRedirects) {
      expect(run(legacyRoute.load, { strand: r.strand, slug: r.slug })).toEqual({ to: r.to });
    }
    expect(
      statusOf(() => run(legacyRoute.load, { strand: strands()[0].slug, slug: 'missing' })),
    ).toBe(404);
  });
});
