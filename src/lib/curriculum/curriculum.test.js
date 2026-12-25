import { describe, it, expect } from 'vitest';
import { SUBJECTS } from '#lib/core/subjects.js';
import { findLesson } from '#lib/dsa/curriculum/index.js';
import {
  chapterName,
  chapterPath,
  classPath,
  gradeNumber,
  gradePath,
  gradeSlug,
  lessonPath,
  strandPath,
  subjectPath,
} from './index.js';
import {
  chapter,
  chapterCard,
  chapterView,
  grade,
  gradeView,
  grades,
  lesson,
  lessonStatus,
  lessonView,
  prevNext,
  strandView,
  strands,
} from './index.server.js';
import { relatedDsa } from './dsa-links.server.js';
import dsaLinks from './tin-hoc/dsa-links.json';
import { grade as matchGrade } from '../../params/grade.js';
import { strand as matchStrand } from '../../params/strand.js';
import { subject as matchSubject } from '../../params/subject.js';

const KINDS = ['theory', 'practice', 'review', 'activity', 'chuyen-de'];
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The generated strand list of each subject, which the route matcher reads. */
const strandFiles = /** @type {Record<string, string[]>} */ (
  import.meta.glob('./*/strands.json', { eager: true, import: 'default' })
);
/** @param {string} subject */
const strandSlugs = (subject) => strandFiles[`./${subject}/strands.json`];
const slugs = SUBJECTS.map((s) => s.slug);

describe('subjects', () => {
  it('has one curriculum folder per subject', () => {
    const folders = Object.keys(strandFiles).map((path) => path.split('/')[1]);
    expect(folders.sort()).toEqual([...slugs].sort());
  });

  it('holds the expected number of chapters and lessons', () => {
    const count = (/** @type {string} */ s) => {
      const chapters = grades(s).flatMap((g) => g.chapters);
      return [chapters.length, chapters.reduce((n, c) => n + c.lessons.length, 0)];
    };
    expect(Object.fromEntries(slugs.map((s) => [s, count(s)]))).toEqual({
      toan: [158, 784],
      'khoa-hoc-tu-nhien': [45, 195],
      'vat-li': [24, 116],
      'hoa-hoc': [31, 108],
      'sinh-hoc': [30, 123],
      'tin-hoc': [86, 335],
    });
  });
});

describe.each(SUBJECTS.map((s) => [s.slug, s]))(
  'curriculum shape of %s',
  (subject, { from, to }) => {
    it('covers its grades in order', () => {
      expect(grades(subject).map((g) => g.grade)).toEqual(
        Array.from({ length: to - from + 1 }, (_, i) => from + i),
      );
    });

    it('keeps only the whitelisted fields', () => {
      for (const g of grades(subject)) {
        expect(Object.keys(g)).toEqual(['grade', 'volumes', 'chapters']);
        for (const c of g.chapters) {
          expect(Object.keys(c)).toEqual([
            'no',
            'label',
            'title',
            'slug',
            'strand',
            'volume',
            'lessons',
          ]);
          for (const l of c.lessons) {
            expect(Object.keys(l)).toEqual([
              'no',
              'title',
              'slug',
              'kind',
              'keyIdeas',
              'interactiveIdea',
            ]);
          }
        }
      }
    });

    it('gives every chapter a label and one of its grade volumes', () => {
      for (const g of grades(subject)) {
        expect(g.volumes.length).toBeGreaterThan(0);
        for (const c of g.chapters) {
          expect(c.label.trim(), `lop-${g.grade}/${c.slug}`).not.toBe('');
          expect(g.volumes, `lop-${g.grade}/${c.slug}`).toContain(c.volume);
          expect(c.lessons.length, `lop-${g.grade}/${c.slug}`).toBeGreaterThan(0);
        }
      }
    });

    it('gives every lesson a known kind, key ideas and an interactive idea', () => {
      for (const g of grades(subject)) {
        for (const c of g.chapters) {
          for (const l of c.lessons) {
            const at = lessonPath(subject, g.grade, c.slug, l.slug);
            expect(KINDS, at).toContain(l.kind);
            expect(l.title.trim(), at).not.toBe('');
            expect(l.keyIdeas.length, at).toBeGreaterThan(0);
            expect(l.interactiveIdea.trim(), at).not.toBe('');
          }
        }
      }
    });

    it('keeps slugs at most 80 characters, well-formed and unique within a grade', () => {
      for (const g of grades(subject)) {
        const chapterSlugs = new Set();
        const lessonSlugs = new Set();
        for (const c of g.chapters) {
          expect(c.slug.length, c.slug).toBeLessThanOrEqual(80);
          expect(c.slug).toMatch(SLUG_RE);
          expect(chapterSlugs.has(c.slug), `duplicate chapter ${c.slug}`).toBe(false);
          chapterSlugs.add(c.slug);
          for (const l of c.lessons) {
            expect(l.slug.length, l.slug).toBeLessThanOrEqual(80);
            expect(l.slug).toMatch(SLUG_RE);
            expect(lessonSlugs.has(l.slug), `duplicate lesson ${l.slug}`).toBe(false);
            lessonSlugs.add(l.slug);
          }
        }
      }
    });

    it('lists every chapter strand once, in order of first appearance', () => {
      expect(strands(subject).map((s) => s.slug)).toEqual(strandSlugs(subject));
      const total = strands(subject).reduce((n, s) => n + s.chapters.length, 0);
      expect(total).toBe(grades(subject).reduce((n, g) => n + g.chapters.length, 0));
    });

    it('groups chapters of a strand across grades in grade order', () => {
      for (const s of strands(subject)) {
        const order = s.chapters.map(({ grade: g }) => g.grade);
        expect(order).toEqual([...order].sort((a, b) => a - b));
        for (const { chapter: c } of s.chapters) expect(c.strand).toBe(s.slug);
      }
    });

    it('walks prev/next across chapter and grade boundaries, and stops at its ends', () => {
      const all = grades(subject);
      const refs = all.flatMap((g) =>
        g.chapters.flatMap((c) => c.lessons.map((l) => ({ g, c, l }))),
      );
      const crossesGrade = refs.findIndex(({ g }) => g === all[1]);
      const crossesChapter = refs.findIndex(({ c }) => c === all[0].chapters[1]);
      for (const at of [0, 1, crossesChapter - 1, crossesChapter, crossesGrade - 1, crossesGrade]) {
        const { g, c, l } = refs[at];
        const { prev, next } = prevNext(subject, g.grade, c.slug, l.slug);
        expect(prev?.lesson, `before ${l.slug}`).toBe(refs[at - 1]?.l);
        expect(next?.lesson, `after ${l.slug}`).toBe(refs[at + 1]?.l);
        expect(next?.grade).toBe(refs[at + 1].g);
        expect(next?.chapter).toBe(refs[at + 1].c);
        const after = refs[at + 1];
        expect(next?.path).toBe(lessonPath(subject, after.g.grade, after.c.slug, after.l.slug));
      }
      const last = /** @type {(typeof refs)[number]} */ (refs.at(-1));
      const end = prevNext(subject, last.g.grade, last.c.slug, last.l.slug);
      expect(end.next).toBeNull();
      expect(end.prev?.lesson).toBe(refs.at(-2)?.l);
      expect(prevNext(subject, all[0].grade, 'missing', 'missing')).toEqual({
        prev: null,
        next: null,
      });
    });
  },
);

describe('khoa-hoc-tu-nhien', () => {
  it.each([
    [6, 55],
    [7, 42],
    [8, 47],
    [9, 51],
  ])('runs Bài 1 to the last without a gap in lớp %i', (n, last) => {
    const lessons = grade('khoa-hoc-tu-nhien', n)?.chapters.flatMap((c) => c.lessons) ?? [];
    const numbers = lessons.map((l) => Number(/^Bài (\d+)\./.exec(l.title)?.[1]));
    expect(numbers).toEqual(Array.from({ length: last }, (_, i) => i + 1));
    expect(lessons.map((l) => l.no)).toEqual(numbers);
  });

  it('numbers its chapters in Roman numerals, in book order', () => {
    const numerals = 'I II III IV V VI VII VIII IX X XI XII XIII XIV'.split(' ');
    for (const g of grades('khoa-hoc-tu-nhien')) {
      const labels = g.chapters.map((c) => c.label).filter((label) => label !== 'Mở đầu');
      expect(labels, `lop-${g.grade}`).toEqual(labels.map((_, i) => `Chương ${numerals[i]}`));
    }
  });
});

describe('links to the algorithm lessons', () => {
  const links = Object.entries(/** @type {Record<string, string[]>} */ (dsaLinks));

  it('start at Tin học lessons and end at algorithm lessons', () => {
    expect(links).toHaveLength(44);
    for (const [key, targets] of links) {
      const [g, c, b] = key.split('/');
      expect(lesson('tin-hoc', g, c, b), key).toBeDefined();
      expect(targets.length, key).toBeGreaterThan(0);
      for (const slug of targets) expect(findLesson(slug), `${key} → ${slug}`).toBeDefined();
    }
    expect(new Set(links.flatMap(([, targets]) => targets)).size).toBe(35);
  });

  it('give each link its title and its path in the extension', () => {
    const [key, targets] = links[0];
    const [g, c, b] = key.split('/');
    const related = relatedDsa('tin-hoc', g, c, b);
    expect(related).toHaveLength(targets.length);
    for (const [i, { title, path }] of related.entries()) {
      const found = findLesson(targets[i]);
      expect(title).toBe(found?.lesson.title);
      expect(path).toBe(`/tin-hoc/chuyen-sau/${found?.chapter.slug}/${targets[i]}/`);
    }
    expect(relatedDsa('tin-hoc', Number(g.slice(4)), c, b)).toEqual(related);
    expect(relatedDsa('toan', g, c, b)).toEqual([]);
    expect(relatedDsa('tin-hoc', g, c, 'missing')).toEqual([]);
  });
});

describe('param matchers', () => {
  const allStrands = slugs.flatMap(strandSlugs);

  it('accepts lop-1 to lop-12 only', () => {
    for (let n = 1; n <= 12; n++) expect(matchGrade(gradeSlug(n))).toBe(`lop-${n}`);
    for (const bad of ['lop-0', 'lop-13', 'lop-01', 'lop-', 'lop-6x', 'so-hoc']) {
      expect(matchGrade(bad), bad).toBeUndefined();
    }
  });

  it('accepts the six subjects only', () => {
    for (const s of slugs) expect(matchSubject(s)).toBe(s);
    for (const bad of ['lop-6', 'so-hoc', 'constructor', '', 'TOAN', 'tim-bai', 'thuat-ngu']) {
      expect(matchSubject(bad), bad).toBeUndefined();
    }
  });

  it('accepts curriculum strands only', () => {
    for (const s of allStrands) expect(matchStrand(s)).toBe(s);
    for (const bad of ['lop-6', 'unknown', '', 'SO-HOC'])
      expect(matchStrand(bad), bad).toBeUndefined();
  });

  it('keeps the grade and strand namespaces apart', () => {
    for (const s of allStrands) expect(matchGrade(s), s).toBeUndefined();
    for (let n = 1; n <= 12; n++) expect(matchStrand(gradeSlug(n))).toBeUndefined();
  });

  it('leaves the address of the algorithm extension free', () => {
    expect(allStrands).not.toContain('chuyen-sau');
  });
});

describe('path builders', () => {
  it('build root-relative paths with a trailing slash, from a grade number or slug', () => {
    for (const g of [6, 'lop-6']) {
      expect(classPath(g)).toBe('/lop-6/');
      expect(gradePath('toan', g)).toBe('/toan/lop-6/');
      expect(chapterPath('toan', g, 'a')).toBe('/toan/lop-6/a/');
      expect(lessonPath('toan', g, 'a', 'b')).toBe('/toan/lop-6/a/b/');
    }
    expect(subjectPath('vat-li')).toBe('/vat-li/');
    expect(strandPath('toan', 'so-hoc')).toBe('/toan/so-hoc/');
  });

  it('reads a grade number from a key', () => {
    expect(gradeNumber(6)).toBe(6);
    expect(gradeNumber('lop-6')).toBe(6);
    expect(gradeNumber('so-hoc')).toBeNaN();
  });
});

describe('accessors', () => {
  const g6 = grade('toan', 6);
  const firstChapter = g6?.chapters[0];
  const firstLesson = firstChapter?.lessons[0];
  if (!g6 || !firstChapter || !firstLesson) throw new Error('toan/lop-6 has no lessons');
  const [c, b] = [firstChapter.slug, firstLesson.slug];

  it('finds a grade by number or route slug', () => {
    expect(g6.grade).toBe(6);
    expect(grade('toan', 'lop-6')).toBe(g6);
    expect(grade('toan', 13)).toBeUndefined();
    expect(grade('toan', 'so-hoc')).toBeUndefined();
    expect(grade('vat-li', 6)).toBeUndefined();
  });

  it('finds chapters and lessons by slug, within one subject', () => {
    expect(chapter('toan', 'lop-6', c)).toBe(firstChapter);
    expect(lesson('toan', 6, c, b)).toBe(firstLesson);
    expect(chapter('toan', 6, 'missing')).toBeUndefined();
    expect(lesson('toan', 6, c, 'missing')).toBeUndefined();
    expect(lesson('khoa-hoc-tu-nhien', 6, c, b)).toBeUndefined();
  });

  it('gives nothing for an unknown subject, without throwing', () => {
    for (const s of ['am-nhac', '', 'constructor', '__proto__']) {
      expect(grades(s)).toEqual([]);
      expect(strands(s)).toEqual([]);
      expect(grade(s, 6)).toBeUndefined();
      expect(chapter(s, 6, c)).toBeUndefined();
      expect(lesson(s, 6, c, b)).toBeUndefined();
      expect(lessonStatus(s, 6, c, b)).toBe('stub');
      expect(prevNext(s, 6, c, b)).toEqual({ prev: null, next: null });
      expect(chapterCard(s, 6, c)).toBeUndefined();
      expect(gradeView(s, 6)).toBeUndefined();
      expect(chapterView(s, 6, c)).toBeUndefined();
      expect(lessonView(s, 6, c, b)).toBeUndefined();
      expect(strandView(s, 'so-hoc')).toBeUndefined();
    }
  });

  it('reports a lesson without content.vi.js as a stub', () => {
    expect(lessonStatus('toan', 6, c, b)).toBe('live');
    expect(lessonStatus('toan', 'lop-6', c, b)).toBe('live');
    expect(lessonStatus('toan', 6, 'missing', 'missing')).toBe('stub');
    const tin = grades('tin-hoc')[0];
    const [stubChapter] = tin.chapters;
    expect(lessonStatus('tin-hoc', tin.grade, stubChapter.slug, stubChapter.lessons[0].slug)).toBe(
      'stub',
    );
  });

  it('gives a chapter card its lesson paths and the number of live lessons', () => {
    expect(chapterCard('toan', 'lop-6', c)).toEqual({
      grade: 6,
      path: `/toan/lop-6/${c}/`,
      label: firstChapter.label,
      title: firstChapter.title,
      volume: firstChapter.volume,
      live: firstChapter.lessons.length,
      lessons: firstChapter.lessons.map((l) => `/toan/lop-6/${c}/${l.slug}/`),
    });
  });

  it('gives a grade and a strand their chapter cards', () => {
    const view = gradeView('toan', 'lop-6');
    expect(view).toMatchObject({ subject: 'toan', grade: 6, volumes: g6.volumes });
    expect(view?.chapters).toEqual(g6.chapters.map((x) => chapterCard('toan', 6, x.slug)));

    const [strand] = strands('toan');
    expect(strandView('toan', strand.slug)).toEqual({
      subject: 'toan',
      slug: strand.slug,
      chapters: strand.chapters.map((x) => chapterCard('toan', x.grade.grade, x.chapter.slug)),
    });
    expect(strandView('toan', 'co-hoc')).toBeUndefined();
  });

  it('tells chapters of one grade with the same title apart', () => {
    for (const { slug: s } of SUBJECTS) {
      for (const g of grades(s)) {
        const names = g.chapters.map((x) => {
          const view = chapterView(s, g.grade, x.slug);
          return view && chapterName(view);
        });
        expect(new Set(names).size, `${s} lớp ${g.grade}`).toBe(names.length);
      }
    }
  });

  it('gives chapter and lesson pages only what they show', () => {
    expect(chapterView('toan', 'lop-6', c)).toEqual({
      subject: 'toan',
      grade: 6,
      slug: c,
      label: firstChapter.label,
      title: firstChapter.title,
      lessons: firstChapter.lessons.map((l) => ({
        slug: l.slug,
        title: l.title,
        kind: l.kind,
        live: true,
        path: `/toan/lop-6/${c}/${l.slug}/`,
      })),
    });
    const next = firstChapter.lessons[1];
    const { prev } = prevNext('toan', 6, c, b);
    expect(lessonView('toan', 'lop-6', c, b)).toEqual({
      subject: 'toan',
      grade: { grade: 6 },
      chapter: { slug: c, label: firstChapter.label, title: firstChapter.title },
      lesson: { slug: b, title: firstLesson.title, kind: firstLesson.kind },
      prev: { path: prev?.path, lesson: { title: prev?.lesson.title } },
      next: { path: `/toan/lop-6/${c}/${next.slug}/`, lesson: { title: next.title } },
    });
  });
});
