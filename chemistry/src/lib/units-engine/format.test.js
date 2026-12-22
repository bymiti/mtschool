// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
import { describe, expect, it } from 'vitest';
import { parseNumber } from './format.js';

describe('parseNumber', () => {
  it.each([
    ['0.125', 0.125],
    ['-0.125', -0.125],
    ['0,125', 0.125],
    ['0.5', 0.5],
    ['1.250', 1250],
    ['12.500.000', 12500000],
    ['−1.250', -1250],
    ['1.250,75', 1250.75],
    ['2.5', 2.5],
  ])('reads %j as %d', (text, value) => {
    expect(parseNumber(text)).toBe(value);
  });

  it.each(['', 'abc', '1.2.3', '0.125.000'])('gives NaN for %j', (text) => {
    expect(parseNumber(text)).toBeNaN();
  });
});
