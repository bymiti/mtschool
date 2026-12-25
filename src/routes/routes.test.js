import { render } from 'svelte/server';
import { describe, it, expect, vi } from 'vitest';
import {
  chapterView,
  grades,
  gradeView,
  lessonStatus,
  lessonView,
  strands,
  strandView,
} from '#lib/curriculum/index.server.js';
import { gradePath, gradeSlug, lessonPath } from '#lib/curriculum/index.js';
import { t } from '#lib/i18n/index.js';
import { nearestGrade } from '#lib/core/crumbs.js';
import { SUBJECTS, subjectName, subjectsOfGrade } from '#lib/core/subjects.js';
import ChapterHub from '#lib/core/chapter-hub.svelte';
import ClassPage from '#lib/core/class-page.svelte';
import GradeHub from '#lib/core/grade-hub.svelte';
import LessonPage from '#lib/core/lesson-page.svelte';
import SiteShell from '#lib/core/site-shell.svelte';
import StrandHub from '#lib/core/strand-hub.svelte';
import SubjectHub from '#lib/core/subject-hub.svelte';
import HomePage from './+page.svelte';
import * as classRoute from './[grade=grade]/+page.server.js';
import * as subjectRoute from './[subject=subject]/+page.server.js';
import * as strandRoute from './[subject=subject]/[strand=strand]/+page.server.js';
import * as gradeRoute from './[subject=subject]/[grade=grade]/+page.server.js';
import * as chapterRoute from './[subject=subject]/[grade=grade]/[chapter]/+page.server.js';
import * as lessonServer from './[subject=subject]/[grade=grade]/[chapter]/[lesson]/+page.server.js';
import * as lessonRoute from './[subject=subject]/[grade=grade]/[chapter]/[lesson]/+page.js';
import { grade as matchGrade } from '../params/grade.js';
import { strand as matchStrand } from '../params/strand.js';
import { subject as matchSubject } from '../params/subject.js';

/** A curriculum lesson that can never have a content file. */
const UNWRITTEN = vi.hoisted(() => ({
  subject: 'toan',
  grade: 'lop-0',
  chapter: 'chuong-chua-soan',
  lesson: 'bai-chua-soan',
}));

vi.mock('#lib/curriculum/index.server.js', async (importOriginal) => {
  const actual = /** @type {typeof import('#lib/curriculum/index.server.js')} */ (
    await importOriginal()
  );
  /** @param {unknown[]} at */
  const unwritten = (...at) =>
    [UNWRITTEN.subject, UNWRITTEN.grade, UNWRITTEN.chapter, UNWRITTEN.lesson].every(
      (part, i) => part === at[i],
    );
  return {
    ...actual,
    /** @type {typeof actual.lesson} */
    lesson: (s, g, c, b) =>
      unwritten(s, g, c, b)
        ? /** @type {any} */ ({ slug: b, keyIdeas: ['Ý chính'], interactiveIdea: 'Kéo thử.' })
        : actual.lesson(s, g, c, b),
    /** @type {typeof actual.lessonView} */
    lessonView: (s, g, c, b) =>
      unwritten(s, g, c, b)
        ? /** @type {any} */ ({ subject: s, grade: { grade: 0 }, lesson: { slug: b } })
        : actual.lessonView(s, g, c, b),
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

/** @param {string} html @returns {string[]} every link target, in page order */
const hrefs = (html) => [...html.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)].map((m) => m[1]);

const subjects = SUBJECTS.map((s) => s.slug);
const allGrades = subjects.flatMap((subject) => grades(subject).map((g) => ({ subject, g })));
const allLessons = allGrades.flatMap(({ subject, g }) =>
  g.chapters.flatMap((c) => c.lessons.map((l) => ({ subject, g, c, l }))),
);

/** The first written lesson of a subject. @param {string} subject */
function firstWritten(subject) {
  const found = allLessons.find(
    ({ subject: s, g, c, l }) =>
      s === subject && lessonStatus(s, g.grade, c.slug, l.slug) === 'live',
  );
  if (!found) throw new Error(`${subject} has no written lesson`);
  const { g, c, l } = found;
  return { subject, grade: gradeSlug(g.grade), chapter: c.slug, lesson: l.slug };
}

describe('prerender entries', () => {
  it('generates every class, subject, grade, chapter, lesson and strand path', () => {
    expect(classRoute.entries()).toHaveLength(12);
    expect(subjectRoute.entries()).toHaveLength(6);
    expect(gradeRoute.entries()).toHaveLength(35);
    expect(chapterRoute.entries()).toHaveLength(374);
    expect(lessonServer.entries()).toHaveLength(1661);
    expect(strandRoute.entries()).toHaveLength(73);
  });

  it('produces params the route matchers accept', async () => {
    for (const e of await classRoute.entries()) expect(matchGrade(e.grade), e.grade).toBe(e.grade);
    for (const e of [...(await gradeRoute.entries()), ...(await chapterRoute.entries())]) {
      expect(matchSubject(e.subject), e.subject).toBe(e.subject);
      expect(matchGrade(e.grade), e.grade).toBe(e.grade);
    }
    for (const e of await strandRoute.entries()) {
      expect(matchStrand(e.strand), e.strand).toBe(e.strand);
    }
  });

  it('generates each lesson path once', async () => {
    const paths = (await lessonServer.entries()).map((e) =>
      lessonPath(e.subject, e.grade, e.chapter, e.lesson),
    );
    expect(new Set(paths).size).toBe(paths.length);
  });
});

describe('hub loads', () => {
  it('gives a class every subject taught in it', () => {
    for (let n = 1; n <= 12; n++) {
      const out = run(classRoute.load, { grade: `lop-${n}` });
      expect(out.grade).toBe(n);
      expect(out.subjects.map((/** @type {any} */ s) => s.subject)).toEqual(
        subjectsOfGrade(n).map((s) => s.slug),
      );
      expect(out.extension).toBe(n >= 10 ? '/tin-hoc/chuyen-sau/' : null);
    }
    expect(statusOf(() => run(classRoute.load, { grade: 'lop-13' }))).toBe(404);
  });

  it.each(subjects)('resolves the subject page of %s', (subject) => {
    const out = run(subjectRoute.load, { subject });
    expect(out.grades.map((/** @type {any} */ g) => g.grade)).toEqual(
      grades(subject).map((g) => g.grade),
    );
    for (const g of out.grades) {
      const lessons = grades(subject)
        .find((x) => x.grade === g.grade)
        ?.chapters.flatMap((c) => c.lessons);
      expect(g.lessons).toBe(lessons?.length);
      expect(g.live).toBe(subject === 'tin-hoc' ? 0 : g.lessons);
    }
    expect(out.strands).toEqual(strands(subject).map((s) => s.slug));
    expect(out.extension).toBe(subject === 'tin-hoc' ? '/tin-hoc/chuyen-sau/' : null);
  });

  it.each(subjects)('resolves a grade and its chapters of %s, and 404s on unknown slugs', (s) => {
    const g = grades(s)[0];
    const c = g.chapters[0];
    const params = { subject: s, grade: gradeSlug(g.grade) };
    expect(run(gradeRoute.load, params)).toEqual({
      view: gradeView(s, g.grade),
      hasTerms: s !== 'tin-hoc',
    });
    expect(run(chapterRoute.load, { ...params, chapter: c.slug }).chapter).toEqual(
      chapterView(s, g.grade, c.slug),
    );
    expect(statusOf(() => run(chapterRoute.load, { ...params, chapter: 'missing' }))).toBe(404);
  });

  it('404s on an unknown subject and on a grade the subject does not have', () => {
    expect(statusOf(() => run(subjectRoute.load, { subject: 'am-nhac' }))).toBe(404);
    expect(statusOf(() => run(gradeRoute.load, { subject: 'am-nhac', grade: 'lop-6' }))).toBe(404);
    expect(statusOf(() => run(gradeRoute.load, { subject: 'vat-li', grade: 'lop-6' }))).toBe(404);
  });

  it('counts the exercises of every written lesson for its chapter hub', () => {
    for (const subject of subjects.filter((s) => s !== 'tin-hoc')) {
      const params = firstWritten(subject);
      const lesson = run(lessonServer.load, params);
      const { practiceCounts } = run(chapterRoute.load, params);
      expect(practiceCounts[params.lesson], subject).toBe(lesson.content.practice.length);
    }
  });

  it('resolves every strand under its own subject only', () => {
    for (const subject of subjects) {
      for (const { slug } of strands(subject)) {
        const out = run(strandRoute.load, { subject, strand: slug });
        expect(out.strand).toEqual(strandView(subject, slug));
      }
    }
    expect(statusOf(() => run(strandRoute.load, { subject: 'vat-li', strand: 'so-hoc' }))).toBe(
      404,
    );
  });
});

describe('lesson loads', () => {
  it('returns null content for an unwritten lesson and 404s outside the curriculum', () => {
    expect(run(lessonServer.load, UNWRITTEN)).toMatchObject({
      subject: 'toan',
      content: null,
      plan: { ideas: ['Ý chính'], preview: 'Kéo thử.' },
      terms: [],
      related: [],
    });
    const params = firstWritten('toan');
    expect(statusOf(() => run(lessonServer.load, { ...params, lesson: 'missing' }))).toBe(404);
    expect(statusOf(() => run(lessonServer.load, { ...params, subject: 'vat-li' }))).toBe(404);
  });

  it('adds curriculum context and prev/next on the server', () => {
    const [first, second] = allLessons;
    const params = firstWritten('toan');
    const out = run(lessonServer.load, params);
    expect(out).toMatchObject({
      ...lessonView(params.subject, params.grade, params.chapter, params.lesson),
    });
    expect(out.lesson.title).toBe(first.l.title);
    expect(out.prev).toBeNull();
    expect(out.next.lesson.title).toBe(second.l.title);
    expect(out.plan).toBeNull();
  });

  it.each(subjects.filter((s) => s !== 'tin-hoc'))(
    'adds the widgets of the lesson folder in %s',
    async (subject) => {
      const params = firstWritten(subject);
      const data = run(lessonServer.load, params);
      const out = await run(lessonRoute.load, params, data);
      expect(out).toMatchObject(data);
      expect(out.widget !== null || Object.keys(out.widgets).length > 0).toBe(true);
    },
  );

  it('loads no widget for a stub', async () => {
    const data = { content: null };
    const params = { subject: 'tin-hoc', grade: 'lop-7', chapter: 'a', lesson: 'b' };
    expect(await run(lessonRoute.load, params, data)).toEqual({
      content: null,
      widget: null,
      widgets: {},
    });
  });

  it('links a Tin học lesson to the algorithm lessons that go deeper', () => {
    const { c, l } =
      allLessons.find(
        (x) => x.subject === 'tin-hoc' && x.g.grade === 7 && x.l.title.startsWith('Bài 14.'),
      ) ?? allLessons[0];
    const params = { subject: 'tin-hoc', grade: 'lop-7', chapter: c.slug, lesson: l.slug };
    const { related } = run(lessonServer.load, params);
    expect(related.length).toBeGreaterThan(0);
    for (const r of related) expect(r.path).toMatch(/^\/tin-hoc\/chuyen-sau\/[a-z0-9-]+\/[^/]+\/$/);
  });
});

describe('fixed routes', () => {
  it('take no slug that a subject or a strand uses', () => {
    for (const slug of ['tim-bai', 'thuat-ngu', 'chuyen-sau']) {
      expect(matchSubject(slug), slug).toBeUndefined();
      expect(matchStrand(slug), slug).toBeUndefined();
    }
  });
});

describe('textbook pages', () => {
  const children = /** @type {any} */ (() => {});

  it('puts the subject next to the band and links the other subjects in the footer', () => {
    const { body } = render(SiteShell, { props: { children, subject: 'vat-li', grade: 10 } });
    expect(body).toContain('data-band="thpt" data-subject="vat-li"');
    const footer = hrefs(body.slice(body.indexOf('<footer')));
    for (const s of subjects) expect(footer.includes(`/base/${s}/`), s).toBe(s !== 'vat-li');
    expect(body).not.toContain('rel="external"');
  });

  it('links every subject in the footer of a page without one', () => {
    const { body } = render(SiteShell, { props: { children } });
    const footer = hrefs(body.slice(body.indexOf('<footer')));
    for (const s of subjects) expect(footer).toContain(`/base/${s}/`);
    expect(body).not.toContain('data-subject');
  });

  it('offers every class and subject, the search and the glossary on the home page', () => {
    const links = hrefs(render(HomePage).body);
    for (let n = 1; n <= 12; n++) expect(links).toContain(`/base/lop-${n}/`);
    for (const s of subjects) expect(links).toContain(`/base/${s}/`);
    expect(links).toEqual(expect.arrayContaining(['/base/tim-bai/', '/base/thuat-ngu/']));
  });

  it('links a class to its subjects', () => {
    const { body } = render(ClassPage, { props: run(classRoute.load, { grade: 'lop-11' }) });
    const links = hrefs(body);
    for (const s of subjectsOfGrade(11)) expect(links).toContain(`/base${gradePath(s.slug, 11)}`);
    expect(links).toContain('/base/tin-hoc/chuyen-sau/');
    expect(links).not.toContain('/base/khoa-hoc-tu-nhien/lop-11/');
  });

  it.each(subjects)('links the grades, strands and glossary of %s', (subject) => {
    const { body } = render(SubjectHub, { props: run(subjectRoute.load, { subject }) });
    const links = hrefs(body);
    for (const g of grades(subject)) expect(links).toContain(`/base${gradePath(subject, g.grade)}`);
    for (const s of strands(subject)) expect(links).toContain(`/base/${subject}/${s.slug}/`);
    expect(links).toContain(`/base/thuat-ngu/${subject}/`);
    expect(links.includes('/base/tin-hoc/chuyen-sau/')).toBe(subject === 'tin-hoc');
  });

  it('links the glossary section of a grade only when it has entries', () => {
    const view = gradeView('vat-li', 10);
    if (!view) throw new Error('vat-li has no lớp 10');
    const anchor = '/base/thuat-ngu/vat-li/#lop-10';
    expect(hrefs(render(GradeHub, { props: { view, hasTerms: true } }).body)).toContain(anchor);
    expect(hrefs(render(GradeHub, { props: { view } }).body)).not.toContain(anchor);
  });

  it('names subject and grade in the trail of a chapter and a strand', () => {
    const params = firstWritten('hoa-hoc');
    const hub = hrefs(render(ChapterHub, { props: run(chapterRoute.load, params) }).body);
    expect(hub).toEqual(
      expect.arrayContaining([
        '/base/hoa-hoc/',
        `/base/hoa-hoc/${params.grade}/`,
        `/base${lessonPath('hoa-hoc', params.grade, params.chapter, params.lesson)}`,
      ]),
    );
    const { strand } = run(strandRoute.load, { subject: 'toan', strand: 'so-hoc' });
    const { head, body } = render(StrandHub, { props: { strand } });
    expect(head).toContain('Số học · Toán');
    for (const c of strand.chapters) expect(hrefs(body)).toContain(`/base${c.path}`);
  });

  it.each(['toan', 'khoa-hoc-tu-nhien', 'vat-li'])('renders a lesson of %s', async (subject) => {
    const params = firstWritten(subject);
    const data = await run(lessonRoute.load, params, run(lessonServer.load, params));
    const { head, body } = render(LessonPage, { props: data });
    const book = t().subjectPage.gradeTitle(subjectName(subject), t().grades[params.grade]);
    expect(head).toContain(`<title>${data.lesson.title} · ${book} — mtschool</title>`);
    expect(body).toContain(`data-subject="${subject}"`);
    expect(hrefs(body)).toContain(`/base/${subject}/${params.grade}/${params.chapter}/`);
  });
});

describe('nearest grade of a missing page', () => {
  it('is the grade of its subject, else the class, else nothing', () => {
    const cases = {
      '/mtschool/toan/lop-6/khong-co/': '/toan/lop-6/',
      '/mtschool/toan/lop-12': '/toan/lop-12/',
      '/toan/lop-6/khong-co/x/': '/toan/lop-6/',
      '/mtschool/lop-6/khong-co/': '/lop-6/',
      '/lop-6/': '/lop-6/',
      '/mtschool/vat-li/lop-6/x/': '/lop-6/',
      '/mtschool/toan/lop-13/': undefined,
      '/mtschool/khong-co/': undefined,
    };
    for (const [pathname, path] of Object.entries(cases)) {
      expect(nearestGrade(pathname)?.path, pathname).toBe(path);
    }
  });
});
