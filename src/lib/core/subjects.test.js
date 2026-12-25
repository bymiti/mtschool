import { describe, expect, it } from 'vitest';
import { SUBJECTS, subjectName, subjectsOfGrade } from './subjects.js';

/** @param {number} n */
const slugs = (n) => subjectsOfGrade(n).map((s) => s.slug);

describe('subjects', () => {
  it('names a subject and falls back to the slug', () => {
    expect(subjectName('hoa-hoc')).toBe('Hoá học');
    expect(subjectName('am-nhac')).toBe('am-nhac');
  });

  it('lists the subjects of a grade in site order', () => {
    expect(slugs(1)).toEqual(['toan']);
    expect(slugs(5)).toEqual(['toan', 'tin-hoc']);
    expect(slugs(6)).toEqual(['toan', 'khoa-hoc-tu-nhien', 'tin-hoc']);
    expect(slugs(11)).toEqual(['toan', 'vat-li', 'hoa-hoc', 'sinh-hoc', 'tin-hoc']);
    expect(slugs(13)).toEqual([]);
  });

  it('covers 35 subject grades', () => {
    expect(SUBJECTS.reduce((n, s) => n + s.to - s.from + 1, 0)).toBe(35);
  });
});
