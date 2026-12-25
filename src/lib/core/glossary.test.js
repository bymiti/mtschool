/// <reference types="node" />
import { describe, expect, it } from 'vitest';
import { readdirSync, statSync } from 'node:fs';
import { grades, lessonStatus } from '#lib/curriculum/index.server.js';
import { KID_MAX_GRADE } from './band.js';
import {
  DEF_MAX,
  KID_DEF_MAX,
  MAX_PER_LESSON,
  MAX_TERMS,
  MIN_TERMS,
  anchorOf,
  fold,
  glossaryErrors,
  glossaryFiles,
  parseSee,
  termsByGrade,
  termsForLesson,
} from './glossary.js';
import { searchFold } from './fold.js';
import {
  filterSections,
  indexRows,
  searchKey,
  searchTerms,
  showsEnglish,
} from './glossary-search.js';
import { SUBJECTS } from './subjects.js';

/** @typedef {import('./glossary.js').GlossaryEntry} GlossaryEntry */

const KB = 1024;
const dataDir = new URL('../glossary/', import.meta.url);
const dataFolders = readdirSync(dataDir);

describe('glossary data files', () => {
  it('sit in one folder per subject that has entries, and nowhere else', () => {
    const known = SUBJECTS.map((s) => /** @type {string} */ (s.slug));
    for (const name of dataFolders) expect(known, name).toContain(name);
    expect(new Set(glossaryFiles.map((f) => f.subject))).toEqual(new Set(dataFolders));
  });
});

/** A subject needs its glossary once it has a written lesson. */
const written = SUBJECTS.map((s) => s.slug).filter((s) =>
  grades(s).some((g) =>
    g.chapters.some((c) =>
      c.lessons.some((l) => lessonStatus(s, g.grade, c.slug, l.slug) === 'live'),
    ),
  ),
);

it('covers the five subjects with lessons', () => {
  expect(written).toEqual(expect.arrayContaining(['toan', 'khoa-hoc-tu-nhien', 'vat-li']));
  expect(written).toEqual(expect.arrayContaining(['hoa-hoc', 'sinh-hoc']));
});

describe.each(written)('glossary data files of %s', (subject) => {
  const folder = new URL(`${subject}/`, dataDir);
  const names = readdirSync(folder);
  const files = glossaryFiles.filter((f) => f.subject === subject);

  it('follow every entry rule', () => {
    expect(glossaryErrors(subject)).toEqual([]);
  });

  it('exist only as lop-N.js or lop-N.<part>.js for grades in the curriculum', () => {
    const known = grades(subject).map((g) => String(g.grade));
    for (const name of names) {
      expect(known, name).toContain(/^lop-(\d+)(\.[a-z-]+)?\.js$/.exec(name)?.[1]);
    }
    expect(files).toHaveLength(names.length);
  });

  it('cover every grade in the curriculum', () => {
    const covered = new Set(files.filter((f) => f.entries.length > 0).map((f) => f.grade));
    expect([...covered]).toEqual(grades(subject).map((g) => g.grade));
  });

  it('stay inside the size budgets', () => {
    let total = 0;
    for (const name of names) {
      const bytes = statSync(new URL(name, folder)).size;
      total += bytes;
      expect(bytes, name).toBeLessThanOrEqual(16 * KB);
    }
    expect(total).toBeLessThanOrEqual(180 * KB);
  });
});

describe('fold', () => {
  it('drops case, diacritics and đ for search', () => {
    expect(fold('Số hữu tỉ')).toBe('so huu ti');
    expect(fold('  Đường   THẲNG ')).toBe('duong thang');
    expect(fold('Phân số')).toBe(fold('phan so'));
  });

  it('takes i and y after one consonant for the same in a search', () => {
    expect(searchFold('Định lý, tỷ lệ, kỹ thuật')).toBe('dinh li, ti le, ki thuat');
    expect(searchFold('Định lí')).toBe(searchFold('định lý'));
    expect(searchFold('quy tắc tay vây ý')).toBe('quy tac tay vay y');
  });
});

/** The subject whose curriculum the rule tests below use: it covers every grade. */
const S = 'toan';

/** The highest grade and its live theory lessons, as `<chapter>/<lesson>`. */
const top = grades(S)[grades(S).length - 1];
const liveTheory = (/** @type {import('#lib/curriculum/index.js').Grade} */ g) =>
  g.chapters.flatMap((c) =>
    c.lessons
      .filter((l) => l.kind === 'theory' && lessonStatus(S, g.grade, c.slug, l.slug) === 'live')
      .map((l) => `${c.slug}/${l.slug}`),
  );
const floorOf = (/** @type {import('#lib/curriculum/index.js').Grade} */ g) =>
  Math.max(
    MIN_TERMS,
    Math.ceil(g.chapters.flatMap((c) => c.lessons).filter((l) => l.kind === 'theory').length / 3),
  );

/**
 * A valid file of `n` entries for grade `g`, spread over its live lessons.
 * @param {import('#lib/curriculum/index.js').Grade} g
 * @param {number} [n]
 * @returns {GlossaryEntry[]}
 */
function validEntries(g, n = floorOf(g)) {
  const lessons = liveTheory(g);
  return Array.from({ length: n }, (_, i) => ({
    id: `muc-${i + 1}`,
    term: `mục thử ${i + 1}`,
    en: `test term ${i + 1}`,
    def: `Khái niệm dùng để kiểm thử, lớp ${g.grade}, số ${i + 1}.`,
    lesson: lessons[i % lessons.length],
  }));
}

/**
 * Errors of one grade's file after a change to its first entry.
 * @param {Record<string, unknown>} change
 */
function errorsWith(change) {
  const entries = validEntries(top);
  entries[0] = /** @type {GlossaryEntry} */ ({ ...entries[0], ...change });
  return glossaryErrors(S, [{ subject: S, grade: top.grade, entries }]);
}

describe('glossaryErrors', () => {
  it('accepts a valid file and an empty one', () => {
    expect(liveTheory(top).length * MAX_PER_LESSON).toBeGreaterThanOrEqual(floorOf(top));
    expect(
      glossaryErrors(S, [{ subject: S, grade: top.grade, entries: validEntries(top) }]),
    ).toEqual([]);
    expect(glossaryErrors(S, [{ subject: S, grade: top.grade, entries: [] }])).toEqual([]);
  });

  it('rejects a grade outside the curriculum', () => {
    expect(glossaryErrors(S, [{ subject: S, grade: 99, entries: [] }])).toEqual([
      'lop-99: this grade is not in the curriculum',
    ]);
  });

  it('checks keys, types and ids', () => {
    expect(errorsWith({ extra: 1 }).join()).toMatch(/unknown key "extra"/);
    expect(errorsWith({ en: '' }).join()).toMatch(/"en" must be a non-empty/);
    expect(errorsWith({ term: ' có cách ' }).join()).toMatch(/"term" must be a non-empty trimmed/);
    expect(errorsWith({ id: 'Muc_1' }).join()).toMatch(/kebab-case/);
    expect(errorsWith({ id: 'muc-2' }).join()).toMatch(/id is used twice/);
    expect(errorsWith({ term: 'Mục thu 2' }).join()).toMatch(/appears twice/);
    expect(errorsWith({ en: 'số' }).join()).toMatch(/en must be ASCII/);
    expect(errorsWith({ aka: [] }).join()).toMatch(/"aka" must be a non-empty array/);
    expect(errorsWith({ see: 'muc-2' }).join()).toMatch(/"see" must be a non-empty array/);
  });

  it('checks the definition', () => {
    const at = (/** @type {string} */ def) => errorsWith({ def }).join();
    expect(at(`${'a'.repeat(DEF_MAX)}.`)).toMatch(/over 240/);
    expect(at('Không có dấu chấm')).toMatch(/full stop/);
    expect(at('Số $x^2$ của một số.')).toMatch(/TeX/);
    expect(at('Một <b>số</b> đậm.')).toMatch(/HTML/);
    expect(at('Một **số** đậm.')).toMatch(/Markdown/);
    expect(at('Câu một. Câu hai. Câu ba.')).toMatch(/3 sentences/);
    expect(at('Mục thử 1 là một khái niệm.')).toMatch(/repeating the term/);
    // The old-style word is escaped, so the site-wide tone-mark scan passes this file.
    expect(at('Phép h\u00f3a giải một bài.')).toMatch(/old-style tone marks/);
    expect(at('Một khái niệm. Ví dụ: 2 + 3 = 5.')).toBe('');
    expect(at('Số viết được dưới dạng a/b với b ≠ 0.')).toBe('');
  });

  it.runIf(grades(S)[0].grade <= KID_MAX_GRADE)('keeps grade 1-5 definitions short', () => {
    const kid = grades(S)[0];
    const entries = validEntries(kid);
    entries[0] = { ...entries[0], def: `${'a'.repeat(KID_DEF_MAX)}.` };
    expect(glossaryErrors(S, [{ subject: S, grade: kid.grade, entries }]).join()).toMatch(
      /over 140/,
    );
  });

  it('checks lessons and see links', () => {
    expect(errorsWith({ lesson: 'khong-co/bai-nao' }).join()).toMatch(/is not a lesson/);
    expect(errorsWith({ lesson: liveTheory(top)[0].split('/')[0] }).join()).toMatch(
      /is not a lesson/,
    );
    expect(errorsWith({ see: ['muc-2'] })).toEqual([]);
    expect(errorsWith({ see: ['muc-404'] }).join()).toMatch(/see "muc-404" has no entry/);
    expect(errorsWith({ see: ['muc-1'] }).join()).toMatch(/points at itself/);
    expect(errorsWith({ see: ['lop-x/muc'] }).join()).toMatch(/must be an id, lop-N/);
  });

  it('checks counts per file and per lesson', () => {
    const few = validEntries(top, floorOf(top) - 1);
    expect(glossaryErrors(S, [{ subject: S, grade: top.grade, entries: few }]).join()).toMatch(
      /at least/,
    );
    const crowded = validEntries(top).map((e) => ({ ...e, lesson: liveTheory(top)[0] }));
    expect(glossaryErrors(S, [{ subject: S, grade: top.grade, entries: crowded }]).join()).toMatch(
      new RegExp(`at most ${MAX_PER_LESSON}`),
    );
  });

  it.runIf(grades(S).length > 1)(
    'resolves see across grades and rejects copied definitions',
    () => {
      const other = grades(S)[grades(S).length - 2];
      const a = validEntries(other);
      const b = validEntries(top);
      b[0] = { ...b[0], see: [`lop-${other.grade}/muc-1`] };
      expect(
        glossaryErrors(S, [
          { subject: S, grade: other.grade, entries: a },
          { subject: S, grade: top.grade, entries: b },
        ]),
      ).toEqual([]);
      b[0] = { ...b[0], def: a[0].def };
      expect(
        glossaryErrors(S, [
          { subject: S, grade: other.grade, entries: a },
          { subject: S, grade: top.grade, entries: b },
        ]).join(),
      ).toMatch(/repeats the definition/);
    },
  );
});

describe('glossaryErrors over subjects and parts', () => {
  const all = validEntries(top);
  const half = Math.ceil(all.length / 2);
  /** @param {GlossaryEntry[]} a @param {GlossaryEntry[]} b */
  const parts = (a, b) =>
    glossaryErrors(S, [
      { subject: S, grade: top.grade, part: 'mot', entries: a },
      { subject: S, grade: top.grade, part: 'hai', entries: b },
    ]);

  it('joins the parts of a grade for its floor, ids, terms and see links', () => {
    const a = all.slice(0, half);
    const b = all.slice(half);
    expect(parts(a, b)).toEqual([]);
    expect(parts([{ ...a[0], see: [b[0].id] }, ...a.slice(1)], b)).toEqual([]);
    expect(parts(a, [{ ...b[0], id: a[0].id }, ...b.slice(1)]).join()).toMatch(
      /hai\/muc-1: id is used twice/,
    );
    expect(parts(a, [{ ...b[0], term: a[0].term }, ...b.slice(1)]).join()).toMatch(/appears twice/);
    expect(parts(a, []).join()).toMatch(/at least/);
  });

  it('counts the most entries per file and the entries per lesson over the grade', () => {
    /** @type {GlossaryEntry[]} */
    const many = validEntries(top, MAX_TERMS + 1);
    expect(parts(many, []).join()).toMatch(`mot: ${MAX_TERMS + 1} entries, at most ${MAX_TERMS}`);
    expect(parts(many.slice(0, half), many.slice(half)).join()).not.toMatch(`at most ${MAX_TERMS}`);
    const lesson = all[0].lesson;
    const crowd = all.slice(0, MAX_PER_LESSON + 1).map((e) => ({ ...e, lesson }));
    expect(parts(crowd.slice(0, 2), crowd.slice(2)).join()).toMatch(
      `${MAX_PER_LESSON + 1} entries for ${lesson}`,
    );
  });

  it('resolves see into another subject, and checks only the subject asked for', () => {
    const other = { ...all[0], id: 'muc-khac', lesson: 'khong-co/bai-nao' };
    /** @param {string} ref */
    const withSee = (ref) =>
      glossaryErrors(S, [
        { subject: S, grade: top.grade, entries: [{ ...all[0], see: [ref] }, ...all.slice(1)] },
        { subject: 'vat-li', grade: 10, entries: [other] },
      ]);
    expect(withSee('vat-li/lop-10/muc-khac')).toEqual([]);
    expect(withSee('lop-10/muc-khac').join()).toMatch(/has no entry/);
    expect(withSee('hoa-hoc/lop-10/muc-khac').join()).toMatch(/has no entry/);
    expect(withSee('vat-li/muc-khac').join()).toMatch(/must be an id, lop-N/);
  });

  it('reads the three forms of a see reference', () => {
    expect(parseSee('vat-li', 10, 'luc')).toEqual({ subject: 'vat-li', grade: 10, id: 'luc' });
    expect(parseSee('vat-li', 10, 'lop-11/luc')).toEqual({
      subject: 'vat-li',
      grade: 11,
      id: 'luc',
    });
    expect(parseSee('vat-li', 10, 'khoa-hoc-tu-nhien/lop-6/luc')).toEqual({
      subject: 'khoa-hoc-tu-nhien',
      grade: 6,
      id: 'luc',
    });
  });
});

describe('searchTerms', () => {
  const rows = indexRows([
    {
      subject: 'toan',
      label: 'Lớp 6',
      terms: [
        { term: 'hợp lực', en: 'net force', anchor: 'lop-6-hop-luc' },
        { term: 'lực đẩy', en: 'push', anchor: 'lop-6-luc-day' },
      ],
    },
    {
      subject: 'vat-li',
      label: 'Lớp 10',
      terms: [{ term: 'lực', en: 'force', anchor: 'lop-10-luc', aka: ['F'] }],
    },
  ]);
  const hits = (/** @type {string} */ q) => searchTerms(rows, q).map((r) => r.term);

  it('puts whole names first, then names that start with the query', () => {
    expect(hits('luc')).toEqual(['lực', 'lực đẩy', 'hợp lực']);
    expect(hits('FORCE')).toEqual(['lực', 'hợp lực']);
    expect(hits('khong co')).toEqual([]);
    expect(hits('  ')).toEqual([]);
  });

  it('links each row to its entry', () => {
    expect(rows.map((r) => r.path)).toContain('/thuat-ngu/vat-li/#lop-10-luc');
  });
});

describe('termsByGrade and termsForLesson', () => {
  const entries = validEntries(top);
  entries[0] = { ...entries[0], term: 'đường thẳng', aka: ['d'], see: ['muc-2'] };
  entries[1] = { ...entries[1], term: 'ánh xạ' };
  const files = [
    { subject: S, grade: top.grade, entries },
    { subject: S, grade: top.grade - 1, entries: [] },
  ];

  it('gives a section to each grade with entries, sorts in Vietnamese order and resolves links', () => {
    const sections = termsByGrade(S, files);
    expect(sections).toHaveLength(1);
    const [own] = sections;
    expect(own).toMatchObject({ id: `lop-${top.grade}`, label: `Lớp ${top.grade}`, band: 'thpt' });
    const terms = own.entries.map((e) => e.term);
    expect(terms.indexOf('ánh xạ')).toBeLessThan(terms.indexOf('đường thẳng'));
    expect(terms.indexOf('đường thẳng')).toBeLessThan(terms.indexOf('mục thử 3'));
    const line = own.entries.find((e) => e.term === 'đường thẳng');
    expect(line).toMatchObject({
      anchor: anchorOf(top.grade, 'muc-1'),
      see: [{ anchor: anchorOf(top.grade, 'muc-2'), term: 'ánh xạ' }],
    });
    expect(line?.lesson.path).toBe(`/${S}/lop-${top.grade}/${entries[0].lesson}/`);
  });

  it('sends no search key to the page, and search still finds term, English name and aka', () => {
    const sections = termsByGrade(S, files);
    for (const e of sections.flatMap((s) => s.entries)) expect(e).not.toHaveProperty('key');
    const keys = new Map(sections.flatMap((s) => s.entries.map((e) => [e.anchor, searchKey(e)])));
    const hits = (/** @type {string} */ q) =>
      filterSections(sections, keys, searchFold(q)).flatMap((s) => s.entries.map((e) => e.term));
    expect(hits('Đường Thẳng')).toEqual(['đường thẳng']);
    expect(hits('duong thang')).toEqual(['đường thẳng']);
    expect(hits('test term 1')).toContain('đường thẳng');
    expect(hits('d')).toContain('đường thẳng');
    expect(hits('anh xa')).toEqual(['ánh xạ']);
    expect(hits('khong co muc nay')).toEqual([]);
    expect(filterSections(sections, keys, '')).toBe(sections);
  });

  it('shows the English name only when it differs from the term', () => {
    expect(showsEnglish({ term: 'đường thẳng', en: 'line' })).toBe(true);
    expect(showsEnglish({ term: 'Python', en: 'python' })).toBe(false);
    expect(showsEnglish({ term: 'hàm', en: 'Hàm' })).toBe(false);
  });

  it('puts the grades of a subject in order, one section each', () => {
    for (const { slug } of SUBJECTS) {
      const expected = slug === 'tin-hoc' ? [] : grades(slug).map((g) => `lop-${g.grade}`);
      expect(termsByGrade(slug).map((s) => s.id)).toEqual(expected);
    }
    expect(termsByGrade('khong-co')).toEqual([]);
  });

  it('links an entry of another subject on that subject page', () => {
    const physics = termsByGrade('vat-li').flatMap((s) => s.entries);
    const weight = physics.find((e) => e.anchor === 'lop-10-trong-luc');
    expect(weight?.see).toContainEqual({
      anchor: 'lop-6-trong-luong',
      term: 'trọng lượng',
      page: '/thuat-ngu/khoa-hoc-tu-nhien/',
    });
    const own = physics.flatMap((e) => e.see).filter((l) => l.page === undefined);
    expect(own.length).toBeGreaterThan(0);
  });

  it('gives a lesson the terms of every part of its grade, by number or slug', () => {
    const [part] = glossaryFiles.filter((f) => f.part !== undefined);
    const [chapter, lesson] = part.entries[0].lesson.split('/');
    const terms = termsForLesson(part.subject, `lop-${part.grade}`, chapter, lesson);
    expect(terms.map((x) => x.term)).toContain(part.entries[0].term);
    expect(termsForLesson(part.subject, part.grade, chapter, lesson)).toEqual(terms);
  });

  it('lists the entries of one lesson', () => {
    const [chapter, lesson] = entries[0].lesson.split('/');
    const terms = termsForLesson(S, top.grade, chapter, lesson, files);
    expect(terms).toContainEqual({ anchor: anchorOf(top.grade, 'muc-1'), term: 'đường thẳng' });
    expect(termsForLesson(S, top.grade, 'khong-co', 'bai-nao', files)).toEqual([]);
  });
});
