import { describe, expect, it } from 'vitest';
import { lessonIndex, lessonRows, parseQuery, searchLessons } from './lesson-search.js';

/** @param {string[]} titles */
const lessons = (...titles) => titles.map((title, i) => ({ title, slug: `b-${i}`, kind: 'x' }));

const source = [
  {
    grade: 7,
    chapters: [
      { slug: 'so', title: 'Số hữu tỉ', lessons: lessons('Bài 24. Biểu thức đại số', 'Ôn tập') },
    ],
  },
  {
    grade: 8,
    chapters: [
      {
        slug: 'ham-so',
        title: 'Hàm số bậc nhất',
        lessons: lessons('Bài 2. Đa thức', 'Bài 24. Phép nhân phân thức', 'Luyện tập chung'),
      },
    ],
  },
  {
    grade: 12,
    chapters: [
      {
        slug: 'tich-phan',
        title: 'Nguyên hàm và tích phân',
        lessons: lessons(
          'Bài 4. Tích phân',
          'Bài 5. Hàm số nguyên',
          'Bài 6. Bảng nguyên hàm',
          'Bài 7. Nguyên hàm',
        ),
      },
    ],
  },
];
const rows = lessonRows(lessonIndex(source));
/** @param {string} q */
const found = (q) => searchLessons(rows, q).map((r) => `${r.grade}: ${r.title}`);

describe('lesson index', () => {
  it('keeps only what the page shows or links to', () => {
    expect(lessonIndex(source)[0]).toEqual({
      grade: 7,
      chapters: [
        {
          slug: 'so',
          title: 'Số hữu tỉ',
          lessons: [
            ['Bài 24. Biểu thức đại số', 'b-0'],
            ['Ôn tập', 'b-1'],
          ],
        },
      ],
    });
  });

  it('gives each lesson its number, grade, chapter and path', () => {
    expect(rows[0]).toMatchObject({
      number: 24,
      grade: 7,
      chapter: 'Số hữu tỉ',
      path: '/lop-7/so/b-0/',
    });
    expect(rows[1].number).toBeNull();
  });
});

describe('parseQuery', () => {
  it('reads the lesson number and grade in any order, spacing and case', () => {
    const want = { lesson: 24, grade: 8, text: '' };
    for (const q of [
      'bài 24 lớp 8',
      'BAI 24, LOP 8',
      'lớp 8 bài 24',
      'bai24 lop8',
      'Bài 24. Lớp 8',
    ])
      expect(parseQuery(q), q).toEqual(want);
  });

  it('keeps the remaining text', () => {
    expect(parseQuery('Hàm số lớp 12')).toEqual({ lesson: null, grade: 12, text: 'ham so' });
    expect(parseQuery('bài 3 đa thức')).toEqual({ lesson: 3, grade: null, text: 'da thuc' });
    expect(parseQuery('bài tập')).toEqual({ lesson: null, grade: null, text: 'bai tap' });
  });

  it('ignores "lớp" while its number is not typed yet', () => {
    expect(parseQuery('bài 24 lớp ')).toEqual({ lesson: 24, grade: null, text: '' });
    expect(parseQuery('lớp')).toEqual({ lesson: null, grade: null, text: '' });
  });
});

describe('searchLessons', () => {
  it('finds nothing for a query without letters or digits', () => {
    for (const q of ['', '   ', '.,!', 'lớp']) expect(found(q), q).toEqual([]);
  });

  it('matches with and without diacritics', () => {
    expect(found('đa thức')).toEqual(['8: Bài 2. Đa thức']);
    expect(found('da thuc')).toEqual(found('đa thức'));
  });

  it('ranks a title that starts with the text, then one holding it, its words, its chapter', () => {
    expect(found('nguyen ham')).toEqual([
      '12: Bài 7. Nguyên hàm',
      '12: Bài 6. Bảng nguyên hàm',
      '12: Bài 5. Hàm số nguyên',
      '12: Bài 4. Tích phân',
    ]);
  });

  it('narrows to the exact number and grade', () => {
    expect(found('bai 24 lop 8')).toEqual(['8: Bài 24. Phép nhân phân thức']);
    expect(found('bài 24')).toEqual([
      '7: Bài 24. Biểu thức đại số',
      '8: Bài 24. Phép nhân phân thức',
    ]);
    expect(found('bài 2')).toEqual(['8: Bài 2. Đa thức']);
    expect(found('bài 24 lớp 9')).toEqual([]);
  });

  it('lists a whole grade in book order', () => {
    expect(found('lớp 8')).toEqual([
      '8: Bài 2. Đa thức',
      '8: Bài 24. Phép nhân phân thức',
      '8: Luyện tập chung',
    ]);
  });

  it('matches from the start of a word only', () => {
    expect(found('hức')).toEqual([]);
    expect(found('thứ')).toHaveLength(3);
    expect(found('da thuc')).not.toContain('7: Bài 24. Biểu thức đại số');
  });
});
