import { describe, expect, it } from 'vitest';
import {
  jumpLinks,
  lessonMark,
  lessonPlace,
  loadLastLesson,
  saveLastLesson,
  solvedCounts,
  startedCount,
} from './progress.js';
import { saveSolved } from './practice-state.js';
import { lessonPath } from '#lib/curriculum/index.js';

/** @param {Record<string, string>} [initial] */
function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    /** @param {string} k */
    getItem: (k) => data.get(k) ?? null,
    /** @param {string} k @param {string} v */
    setItem: (k, v) => void data.set(k, v),
  };
}

const throwing = {
  getItem() {
    throw new Error('SecurityError');
  },
  setItem() {
    throw new Error('QuotaExceededError');
  },
};

const A = '/mtschool/toan/lop-2/a/bai-1/';
const B = '/mtschool/toan/lop-2/a/bai-2/';

describe('solvedCounts', () => {
  it('counts the solved exercises stored under each lesson path', () => {
    const storage = memoryStorage({ [`practice:${A}`]: '[3]' });
    const lessons = [
      { path: A, count: 9 },
      { path: B, count: 5 },
    ];
    expect(solvedCounts(lessons, storage)).toEqual({ [A]: 1, [B]: 0 });
  });

  it('ignores indices the lesson no longer has and unreadable values', () => {
    const storage = memoryStorage({ [`practice:${A}`]: '[0,1,1,12]', [`practice:${B}`]: '{oops' });
    const lessons = [
      { path: A, count: 9 },
      { path: B, count: 5 },
    ];
    expect(solvedCounts(lessons, storage)).toEqual({ [A]: 2, [B]: 0 });
  });

  it('keeps two subjects with the same chapter and lesson slugs apart', () => {
    const [physics, chemistry] = ['vat-li', 'hoa-hoc'].map(
      (subject) => `/mtschool${lessonPath(subject, 10, 'mo-dau', 'bai-1-lam-quen')}`,
    );
    const storage = memoryStorage();
    saveSolved(physics, [0, 2], storage);
    const lessons = [physics, chemistry].map((path) => ({ path, count: 5 }));
    expect(solvedCounts(lessons, storage)).toEqual({ [physics]: 2, [chemistry]: 0 });
  });

  it('counts nothing when storage throws or is missing', () => {
    expect(solvedCounts([{ path: A, count: 9 }], throwing)).toEqual({ [A]: 0 });
    expect(solvedCounts([{ path: A, count: 9 }], null)).toEqual({ [A]: 0 });
  });
});

describe('startedCount', () => {
  it('counts lessons with at least one solved exercise', () => {
    const storage = memoryStorage({ [`practice:${A}`]: '[3]', [`practice:${B}`]: '[]' });
    expect(startedCount([A, B], storage)).toBe(1);
    expect(startedCount([A, B], throwing)).toBe(0);
  });
});

describe('lessonMark', () => {
  it('is empty before the first solved exercise and for a lesson without practice', () => {
    expect(lessonMark(0, 9)).toBeNull();
    expect(lessonMark(0, 0)).toBeNull();
  });

  it('is done only when every exercise is solved', () => {
    expect(lessonMark(1, 9)).toBe('doing');
    expect(lessonMark(8, 9)).toBe('doing');
    expect(lessonMark(9, 9)).toBe('done');
  });
});

describe('last lesson', () => {
  const last = { path: '/toan/lop-2/a/bai-1/', title: 'Bài 1. A' };

  it('round-trips and keeps sites on one origin apart', () => {
    const storage = memoryStorage();
    saveLastLesson('/mtschool/', last, storage);
    expect(loadLastLesson('/mtschool/', storage)).toEqual(last);
    expect(loadLastLesson('/other/', storage)).toBeNull();
  });

  it('ignores junk', () => {
    for (const raw of ['{oops', 'null', '[]', '{"path":1,"title":"x"}', '{"path":"/x/"}']) {
      expect(loadLastLesson('/s/', memoryStorage({ 'last-lesson:/s/': raw })), raw).toBeNull();
    }
  });

  it('never throws', () => {
    expect(() => saveLastLesson('/s/', last, throwing)).not.toThrow();
    expect(() => saveLastLesson('/s/', last, null)).not.toThrow();
    expect(loadLastLesson('/s/', throwing)).toBeNull();
    expect(loadLastLesson('/s/', null)).toBeNull();
  });
});

describe('lessonPlace', () => {
  it('names the subject and grade of a lesson', () => {
    expect(lessonPlace('/toan/lop-2/a/bai-1/')).toEqual({ subject: 'toan', grade: 'lop-2' });
    expect(lessonPlace(lessonPath('khoa-hoc-tu-nhien', 9, 'mo-dau', 'bai-1'))).toEqual({
      subject: 'khoa-hoc-tu-nhien',
      grade: 'lop-9',
    });
  });

  it('refuses every other path', () => {
    for (const path of [
      '/',
      '/lop-2/a/bai-1/',
      '/am-nhac/lop-2/a/bai-1/',
      '/toan/lop-13/a/bai-1/',
      '/toan/lop-2/a/',
      '/toan/lop-2/a/bai-1',
      '/toan/lop-2/a/bai-1/b/',
      '/tin-hoc/chuyen-sau/sorting/bubble-sort/',
      '//evil.example/toan/lop-2/a/bai-1/',
    ]) {
      expect(lessonPlace(path), path).toBeNull();
    }
  });
});

describe('jumpLinks', () => {
  it('links only the parts that exist, in page order', () => {
    expect(jumpLinks({ explore: false, examples: true, practice: true, takeaways: false })).toEqual(
      [
        { id: 'examples', label: 'Ví dụ' },
        { id: 'practice', label: 'Luyện tập' },
      ],
    );
  });
});
