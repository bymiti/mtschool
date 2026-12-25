// @vitest-environment jsdom
import { gzipSync } from 'node:zlib';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { glossarySections } from '#lib/core/glossary-pages.server.js';
import GlossaryTerms from '#lib/core/glossary-terms.svelte';
import { fold } from '#lib/core/fold.js';
import { glossaryFiles } from '#lib/core/glossary.js';
import { SUBJECTS } from '#lib/core/subjects.js';
import { grades, lessonStatus } from '#lib/curriculum/index.server.js';
import { lessonPath } from '#lib/curriculum/index.js';
import { allTerms } from '#lib/dsa/glossary/index.js';
import { lessonOrder } from '#lib/dsa/curriculum/index.js';
import { lessonPath as dsaLessonPath } from '#lib/dsa/lessons/paths.js';
import { subject as matchSubject } from '../../params/subject.js';
import IndexPage from './+page.svelte';
import * as indexServer from './+page.server.js';
import SubjectPage from './[subject=subject]/+page.svelte';
import * as subjectServer from './[subject=subject]/+page.server.js';

vi.mock('$app/paths', () => ({
  resolve: (/** @type {string} */ p) => `/base${p}`,
  asset: (/** @type {string} */ p) => `/base${p}`,
}));

/** @type {Record<string, any> | null} */
let app = null;

/** @param {import('svelte').Component<any>} Component @param {Record<string, any>} props */
function render(Component, props) {
  app = mount(Component, { target: document.body, props });
  flushSync();
}

afterEach(() => {
  if (app) unmount(app);
  app = null;
  document.body.innerHTML = '';
});

const index = /** @type {{ index: import('#lib/core/glossary-search.js').IndexSection[] }} */ (
  indexServer.load(/** @type {any} */ ({}))
).index;

/** @param {string} subject */
const loadSubject = (subject) => subjectServer.load(/** @type {any} */ ({ params: { subject } }));

/** @param {string} subject */
const renderSubject = (subject) => render(SubjectPage, { data: loadSubject(subject) });

/** @param {string} value */
function search(value) {
  const input = /** @type {HTMLInputElement} */ (document.querySelector('input[type="search"]'));
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  flushSync();
}

const status = () => document.querySelector('[role="status"]')?.textContent?.trim();
const entryIds = () => [...document.querySelectorAll('.gl > div')].map((e) => e.id);
/** Links of the search results on the index page. */
const results = () =>
  /** @type {HTMLAnchorElement[]} */ ([...document.querySelectorAll('main a[href*="#"]')]);

const textbookTerms = glossaryFiles.reduce((n, f) => n + f.entries.length, 0);

describe('glossary routes', () => {
  it('prerender one page per subject, and no subject takes the slug', () => {
    expect(subjectServer.entries()).toEqual(SUBJECTS.map((s) => ({ subject: s.slug })));
    expect(matchSubject('thuat-ngu')).toBeUndefined();
  });

  it('load one section per grade, and one for the algorithm extension', () => {
    for (const { slug } of SUBJECTS) {
      const expected =
        slug === 'tin-hoc' ? ['chuyen-sau'] : grades(slug).map((g) => `lop-${g.grade}`);
      expect(glossarySections(slug).map((s) => s.id)).toEqual(expected);
    }
  });

  it('link every term to a page of the site, and see links to an entry that exists', () => {
    const live = new Set(
      SUBJECTS.flatMap(({ slug: s }) =>
        grades(s).flatMap((g) =>
          g.chapters.flatMap((c) =>
            c.lessons
              .filter((l) => lessonStatus(s, g.grade, c.slug, l.slug) === 'live')
              .map((l) => lessonPath(s, g.grade, c.slug, l.slug)),
          ),
        ),
      ),
    );
    for (const e of allTerms()) {
      const [topic, slug] = e.lesson.split('/');
      expect(lessonOrder).toContain(slug);
      live.add(dsaLessonPath({ topic, slug }));
    }
    /** @param {string} s */
    const page = (s) => `/thuat-ngu/${s}/`;
    const anchors = new Set(
      SUBJECTS.flatMap(({ slug }) =>
        glossarySections(slug).flatMap((s) => s.entries.map((e) => `${page(slug)}#${e.anchor}`)),
      ),
    );
    let crossSubject = 0;
    for (const { slug } of SUBJECTS) {
      for (const e of glossarySections(slug).flatMap((s) => s.entries)) {
        expect(live.has(e.lesson.path), `${slug} ${e.anchor}: ${e.lesson.path}`).toBe(true);
        for (const to of e.see) {
          expect(anchors.has(`${to.page ?? page(slug)}#${to.anchor}`), `${e.anchor}`).toBe(true);
          if (to.page) crossSubject += 1;
        }
      }
    }
    expect(crossSubject).toBe(18);
  });
});

describe('glossary page of a subject', () => {
  it('names the subject and lists every term under its grade', () => {
    renderSubject('vat-li');
    expect(document.querySelectorAll('h1')).toHaveLength(1);
    expect(document.querySelector('h1')?.textContent).toBe('Thuật ngữ Vật lí');
    expect(document.getElementById('lop-10')?.getAttribute('data-band')).toBe('thpt');
    const files = glossaryFiles.filter((f) => f.subject === 'vat-li');
    expect(entryIds()).toHaveLength(files.reduce((n, f) => n + f.entries.length, 0));
    expect(document.querySelector('a[href="#lop-12"]')?.textContent).toBe('Lớp 12');
    expect(document.querySelector('nav a[href="/base/thuat-ngu/"]')).not.toBeNull();
  });

  it('opens an entry of another subject on that subject page, with a native load', () => {
    renderSubject('vat-li');
    const link = document.querySelector('#lop-10-trong-luc .see a');
    expect(link?.getAttribute('href')).toBe('/base/thuat-ngu/khoa-hoc-tu-nhien/#lop-6-trong-luong');
    expect(link?.hasAttribute('data-sveltekit-reload')).toBe(true);
  });

  it('shows the algorithm terms under their own ids, marking which side is English', () => {
    renderSubject('tin-hoc');
    expect(entryIds()).toEqual(allTerms().map((e) => e.id));
    expect(document.querySelector('h2')?.textContent).toContain('Chuyên sâu: thuật toán');
    const stack = /** @type {HTMLElement} */ (document.getElementById('stack'));
    expect(stack.querySelector('dt')?.getAttribute('lang')).toBe('en');
    expect(stack.querySelector('dt [lang="vi"]')?.textContent).toBe('(ngăn xếp)');
    const sliding = /** @type {HTMLElement} */ (document.getElementById('cua-so-truot'));
    expect(sliding.querySelector('dt')?.hasAttribute('lang')).toBe(false);
    expect(sliding.querySelector('dt [lang="en"]')?.textContent).toBe('(sliding window)');
    expect(
      sliding.querySelector('a[href="/base/tin-hoc/chuyen-sau/arrays-strings/sliding-window/"]')
        ?.textContent,
    ).toBe('Cửa sổ trượt');
  });

  it('shows the other name only when it differs from the term', () => {
    renderSubject('tin-hoc');
    for (const e of allTerms()) {
      const span = document.getElementById(e.id)?.querySelector('dt span');
      const other = e.vi ?? e.en ?? '';
      if (fold(other) === fold(e.term)) expect(span, e.id).toBeNull();
      else expect(span?.textContent, e.id).toBe(`(${other})`);
    }
  });

  it('filters by name without tone marks, never by definition, and counts the result', () => {
    renderSubject('tin-hoc');
    search('ngan xep');
    expect(entryIds()).toEqual(expect.arrayContaining(['stack', 'call-stack']));
    expect(status()).toBe(`Tìm thấy ${entryIds().length} thuật ngữ`);
    search('LIFO');
    expect(entryIds()).toEqual(['stack']);
    search('zzzz');
    expect(entryIds()).toEqual([]);
    expect(status()).toBe('Không tìm thấy thuật ngữ nào.');
    search('');
    expect(entryIds()).toHaveLength(allTerms().length);
  });

  it('clears a search that hides the entry a link points at, before the browser scrolls', () => {
    renderSubject('tin-hoc');
    search('LIFO');
    expect(document.getElementById('queue')).toBeNull();
    let shown = false;
    window.addEventListener('click', () => (shown = !!document.getElementById('queue')), {
      once: true,
    });
    /** @type {HTMLAnchorElement} */ (document.querySelector('#stack a[href="#queue"]')).click();
    expect(shown).toBe(true);
  });
});

describe('glossary index', () => {
  it('holds every term of every subject once, without definitions', () => {
    const terms = index.flatMap((s) => s.terms);
    expect(terms).toHaveLength(textbookTerms + allTerms().length);
    expect(terms).toHaveLength(1280);
    for (const e of terms) expect(e).not.toHaveProperty('def');
    // Inlined in the page, whose limit is 100 KB gzip.
    expect(gzipSync(JSON.stringify(index)).length).toBeLessThan(40 * 1024);
  });

  it('lists the six subjects with their number of terms, and no term before a search', () => {
    render(IndexPage, { data: { index } });
    const cards = [...document.querySelectorAll('section a')];
    expect(cards.map((a) => a.getAttribute('href'))).toEqual(
      SUBJECTS.map((s) => `/base/thuat-ngu/${s.slug}/`),
    );
    expect(cards.at(-1)?.textContent).toContain(`${allTerms().length} thuật ngữ`);
    expect(results()).toEqual([]);
    expect(status()).toBe('');
  });

  it('finds terms of several subjects, each naming its subject and grade', () => {
    render(IndexPage, { data: { index } });
    search('trong luong');
    const weight = results().find((a) => a.getAttribute('href')?.endsWith('#lop-6-trong-luong'));
    expect(weight?.getAttribute('href')).toBe(
      '/base/thuat-ngu/khoa-hoc-tu-nhien/#lop-6-trong-luong',
    );
    expect(weight?.textContent?.replace(/\s+/g, ' ')).toContain('Khoa học tự nhiên · Lớp 6');
    search('ngan xep');
    const stack = results().find(
      (a) => a.getAttribute('href') === '/base/thuat-ngu/tin-hoc/#stack',
    );
    expect(stack?.querySelector('[lang="en"]')?.textContent).toBe('stack');
    expect(stack?.textContent).toContain('Tin học');
    search('zzzz');
    expect(results()).toEqual([]);
    expect(status()).toBe('Không tìm thấy thuật ngữ nào.');
  });

  it('caps a long result list and says so', () => {
    render(IndexPage, { data: { index } });
    search('a');
    expect(results()).toHaveLength(50);
    expect(status()).toMatch(/^Tìm thấy \d+ thuật ngữ, đang hiện 50 thuật ngữ đầu\.$/);
  });
});

describe('lesson glossary block', () => {
  it('links the terms of a lesson to the page of its subject', () => {
    render(GlossaryTerms, {
      subject: 'vat-li',
      terms: [{ anchor: 'lop-10-trong-luc', term: 'trọng lực' }],
    });
    const hrefs = [...document.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['/base/thuat-ngu/vat-li/#lop-10-trong-luc', '/base/thuat-ngu/vat-li/']);
  });

  it('shows nothing for a lesson that defines no term', () => {
    render(GlossaryTerms, { subject: 'toan', terms: [] });
    expect(document.body.textContent?.trim()).toBe('');
  });
});

describe('way to the subject', () => {
  it.each(SUBJECTS.map((s) => s.slug))('links the glossary of %s to its subject page', (slug) => {
    renderSubject(slug);
    expect(document.querySelector(`main a[href="/base/${slug}/"]`)).not.toBeNull();
  });
});
