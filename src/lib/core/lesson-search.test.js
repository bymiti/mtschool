import { describe, expect, it } from 'vitest';
import {
  exampleQuery,
  isOpenQuery,
  lessonIndex,
  lessonRows,
  parseQuery,
  searchLessons,
} from './lesson-search.js';

/** @param {string[]} titles */
const lessons = (...titles) => titles.map((title, i) => ({ title, slug: `b-${i}`, kind: 'x' }));

const toan = [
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
/** @type {import('./lesson-search.js').SubjectSource[]} */
const source = [
  { subject: 'toan', grades: toan },
  {
    subject: 'tin-hoc',
    grades: [
      {
        grade: 8,
        chapters: [
          {
            slug: 'ung-dung',
            title: 'Ứng dụng tin học',
            lessons: lessons('Bài 8A. Thêm ảnh', 'Bài 24. Lập trình', 'Bài 8B. Xử lí ảnh'),
          },
        ],
      },
    ],
  },
  {
    subject: 'tin-hoc',
    root: '/tin-hoc/mo-rong/',
    topics: [
      { slug: 'searching', title: 'Tìm kiếm', lessons: lessons('Tìm tuần tự', 'Tìm nhị phân') },
    ],
  },
];
const allRows = lessonRows(lessonIndex(source));
/** One subject's rows, for the rules that do not depend on the subject. */
const rows = allRows.filter((r) => r.subject === 'toan');
/** @param {string} q */
const found = (q) => searchLessons(rows, q).map((r) => `${r.grade}: ${r.title}`);
/** @param {string} q @param {import('./subjects.js').SubjectSlug | null} [subject] */
const foundIn = (q, subject) =>
  searchLessons(allRows, q, subject).map((r) => `${r.subject} ${r.grade}: ${r.title}`);

describe('lesson index', () => {
  it('keeps only what the page shows or links to', () => {
    expect(lessonIndex([{ subject: 'toan', grades: toan.slice(0, 1) }])).toEqual([
      {
        subject: 'toan',
        grades: [
          {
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
          },
        ],
      },
    ]);
    expect(lessonIndex(source).at(-1)).toEqual({
      subject: 'tin-hoc',
      root: '/tin-hoc/mo-rong/',
      topics: [
        {
          slug: 'searching',
          title: 'Tìm kiếm',
          lessons: [
            ['Tìm tuần tự', 'b-0'],
            ['Tìm nhị phân', 'b-1'],
          ],
        },
      ],
    });
  });

  it('gives each lesson its number, subject, grade, chapter and path', () => {
    expect(rows[0]).toMatchObject({
      number: 24,
      subject: 'toan',
      grade: 7,
      chapter: 'Số hữu tỉ',
      path: '/toan/lop-7/so/b-0/',
    });
    expect(rows[1].number).toBeNull();
  });

  it('puts a lesson without a grade under the root of its topics', () => {
    expect(allRows.at(-1)).toMatchObject({
      number: null,
      subject: 'tin-hoc',
      grade: null,
      chapter: 'Tìm kiếm',
      path: '/tin-hoc/mo-rong/searching/b-1/',
    });
  });

  it('numbers "Bài 8A" and "Bài 8B" as 8, and keeps the letter out of the name', () => {
    const pair = allRows.filter((r) => r.number === 8);
    expect(pair.map((r) => r.name)).toEqual(['them anh', 'xu li anh']);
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

describe('isOpenQuery', () => {
  it('is true until there is something to look for', () => {
    for (const q of ['', '  ', '.,!', 'lớp', 'Lớp ']) expect(isOpenQuery(q), q).toBe(true);
    for (const q of ['lơ', 'lớp 8', 'bài 2', 'x']) expect(isOpenQuery(q), q).toBe(false);
  });
});

describe('exampleQuery', () => {
  it('names a lesson the site has', () => {
    const example = exampleQuery(rows) ?? '';
    expect(example).toMatch(/^bài \d+ lớp \d+$/);
    expect(found(example)).not.toEqual([]);
  });

  it('is null when no lesson has a number', () => {
    expect(exampleQuery(rows.filter((r) => r.number === null))).toBeNull();
  });

  it('comes from toan, or from the subject asked for', () => {
    expect(exampleQuery(allRows)).toBe(exampleQuery(rows));
    expect(foundIn(exampleQuery(allRows, 'tin-hoc') ?? '', 'tin-hoc')).not.toEqual([]);
    expect(exampleQuery(allRows, 'vat-li')).toBeNull();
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

  it('takes the i and y spellings of one syllable for the same', () => {
    const lawRows = lessonRows(
      lessonIndex([
        {
          subject: 'toan',
          grades: [
            {
              grade: 8,
              chapters: [
                {
                  slug: 'thales',
                  title: 'Định lí Thalès',
                  lessons: lessons('Bài 1. Tỉ lệ thức', 'Quy tắc'),
                },
              ],
            },
          ],
        },
      ]),
    );
    const titles = (/** @type {string} */ q) => searchLessons(lawRows, q).map((r) => r.title);
    expect(titles('định lý Thalès')).toEqual(titles('định lí Thalès'));
    expect(titles('dinh ly')).toHaveLength(2);
    expect(titles('tỷ lệ')).toEqual(['Bài 1. Tỉ lệ thức']);
    expect(titles('quy tắc')).toEqual(['Quy tắc']);
    expect(titles('qui')).toEqual([]);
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

  it('finds the same number in every subject, and only one subject when asked', () => {
    expect(foundIn('bai 24 lop 8')).toEqual([
      'toan 8: Bài 24. Phép nhân phân thức',
      'tin-hoc 8: Bài 24. Lập trình',
    ]);
    expect(foundIn('bai 24 lop 8', 'tin-hoc')).toEqual(['tin-hoc 8: Bài 24. Lập trình']);
    expect(foundIn('bai 24 lop 8', 'vat-li')).toEqual([]);
    expect(foundIn('', 'tin-hoc')).toEqual([]);
  });

  it('finds a lettered lesson by its number, or by number and letter', () => {
    expect(foundIn('bài 8 lớp 8')).toEqual([
      'tin-hoc 8: Bài 8A. Thêm ảnh',
      'tin-hoc 8: Bài 8B. Xử lí ảnh',
    ]);
    expect(foundIn('bài 8b')).toEqual(['tin-hoc 8: Bài 8B. Xử lí ảnh']);
  });

  it('finds a lesson without a grade by its words, never by a grade', () => {
    expect(foundIn('tìm nhị phân')).toEqual(['tin-hoc null: Tìm nhị phân']);
    for (let n = 1; n <= 12; n++) {
      expect(searchLessons(allRows, `lớp ${n}`).every((r) => r.grade === n)).toBe(true);
    }
  });

  it('takes a subject name next to a number as the subject', () => {
    for (const q of ['bài 24 toán lớp 8', 'toán 8 bài 24', 'bài 24 môn Toán lớp 8', 'toan8 bai24'])
      expect(foundIn(q), q).toEqual(['toan 8: Bài 24. Phép nhân phân thức']);
    for (const q of ['tin học lớp 8 bài 24', 'bài 24 tin 8'])
      expect(foundIn(q), q).toEqual(['tin-hoc 8: Bài 24. Lập trình']);
    expect(foundIn('đa thức toán lớp 8')).toEqual(['toan 8: Bài 2. Đa thức']);
    expect(foundIn('toán lớp 8').every((r) => r.startsWith('toan 8:'))).toBe(true);
    expect(foundIn('toán lớp 8', 'toan')).toEqual(foundIn('lớp 8', 'toan'));
    expect(foundIn('toán lớp 8', 'tin-hoc')).toEqual([]);
  });

  it('keeps a subject name that is part of the words looked for', () => {
    const safety = lessonRows(
      lessonIndex([
        {
          subject: 'khoa-hoc-tu-nhien',
          grades: [
            {
              grade: 6,
              chapters: [{ slug: 'a', title: 'Mở đầu', lessons: lessons('Bài 2. An toàn') }],
            },
          ],
        },
        {
          subject: 'toan',
          grades: [
            { grade: 6, chapters: [{ slug: 'b', title: 'Số', lessons: lessons('Bài 2. Ấn') }] },
          ],
        },
      ]),
    );
    const titles = (/** @type {string} */ q) => searchLessons(safety, q).map((r) => r.title);
    expect(titles('an toàn lớp 6')).toEqual(['Bài 2. An toàn']);
    expect(titles('toán lớp 6')).toEqual(['Bài 2. Ấn']);
    expect(titles('toàn')).toEqual(['Bài 2. An toàn']);
  });

  it('marks unwritten lessons and lists them after equally good written ones', () => {
    const [stub, live] = ['Bài 7. Sắp xếp để dễ tìm', 'Sắp xếp tô-pô'];
    const index = lessonIndex([
      {
        subject: 'tin-hoc',
        grades: [
          {
            grade: 3,
            chapters: [
              { slug: 'a', title: 'Dữ liệu', lessons: [{ title: stub, slug: 's', live: false }] },
            ],
          },
        ],
      },
      {
        subject: 'tin-hoc',
        root: '/x/',
        topics: [{ slug: 'g', title: 'Đồ thị', lessons: lessons(live) }],
      },
    ]);
    const hits = searchLessons(lessonRows(index), 'sắp xếp');
    expect(hits.map((r) => [r.title, r.live])).toEqual([
      [live, true],
      [stub, false],
    ]);
  });

  it('matches from the start of a word only', () => {
    expect(found('hức')).toEqual([]);
    expect(found('thứ')).toHaveLength(3);
    expect(found('da thuc')).not.toContain('7: Bài 24. Biểu thức đại số');
  });
});
