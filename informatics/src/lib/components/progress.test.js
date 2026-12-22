// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadSolved, saveSolved } from './progress.js';

const KEY = 'mtinformatics:practice:quiz';

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('saved practice progress', () => {
  it('reads back what was saved and drops the entry of an empty list', () => {
    expect(loadSolved('quiz', 5)).toEqual([]);
    saveSolved('quiz', [0, 3]);
    expect(localStorage.getItem(KEY)).toBe('[0,3]');
    expect(loadSolved('quiz', 5)).toEqual([0, 3]);
    expect(loadSolved('other', 5)).toEqual([]);
    saveSolved('quiz', []);
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it.each([
    ['[0, 9, -1, 0, "2", 1.5, null]', [0]],
    ['{"x":1}', []],
    ['null', []],
    ['not json', []],
    ['', []],
  ])('keeps only the block’s own questions from %s', (raw, solved) => {
    localStorage.setItem(KEY, raw);
    expect(loadSolved('quiz', 5)).toEqual(solved);
  });

  it('counts nothing for a lesson without questions', () => {
    localStorage.setItem(KEY, '[0]');
    expect(loadSolved('quiz', 0)).toEqual([]);
  });

  it('swallows storage errors', () => {
    for (const method of /** @type {const} */ (['getItem', 'setItem', 'removeItem'])) {
      vi.spyOn(Storage.prototype, method).mockImplementation(() => {
        throw new Error('blocked');
      });
    }
    expect(loadSolved('quiz', 5)).toEqual([]);
    expect(() => saveSolved('quiz', [1])).not.toThrow();
    expect(() => saveSolved('quiz', [])).not.toThrow();
  });
});
