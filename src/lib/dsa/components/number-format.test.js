import { describe, expect, it } from 'vitest';
import {
  decimalComma,
  formatNumber,
  formatRounded,
  groupDigits,
  joinNumbers,
} from './number-format.js';

describe('decimalComma', () => {
  it('turns the decimal point of a formatted number into a comma', () => {
    expect(decimalComma('3.96')).toBe('3,96');
    expect(decimalComma('1.50e−3')).toBe('1,50e−3');
    expect(decimalComma('42')).toBe('42');
  });
});

describe('formatNumber', () => {
  it('writes the number in full without a digit count', () => {
    expect(formatNumber(0.75)).toBe('0,75');
    expect(formatNumber(-2.5)).toBe('-2,5');
    expect(formatNumber(9700)).toBe('9700');
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(Infinity)).toBe('Infinity');
  });

  it('keeps exactly the asked decimals', () => {
    expect(formatNumber(2, 2)).toBe('2,00');
    expect(formatNumber(2.345, 1)).toBe('2,3');
    expect(formatNumber(2.5, 0)).toBe('3');
  });
});

describe('formatRounded', () => {
  it('drops decimals that are not needed', () => {
    expect(formatRounded(240)).toBe('240');
    expect(formatRounded(200 / 3)).toBe('66,67');
    expect(formatRounded(1.5)).toBe('1,5');
    expect(formatRounded(156.666, 1)).toBe('156,7');
  });
});

describe('groupDigits', () => {
  it('groups by no-break spaces', () => {
    expect(groupDigits(999)).toBe('999');
    expect(groupDigits(1234567)).toBe('1\u00a0234\u00a0567');
    expect(groupDigits(-12345)).toBe('-12\u00a0345');
  });
});

describe('joinNumbers', () => {
  it('separates by a comma, or by a semicolon next to a decimal comma', () => {
    expect(joinNumbers(['3', '2'])).toBe('3, 2');
    expect(joinNumbers(['3', '1,5'])).toBe('3; 1,5');
    expect(joinNumbers(['7'])).toBe('7');
  });
});
