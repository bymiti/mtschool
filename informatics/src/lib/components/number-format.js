/**
 * Numbers as the pages show them. Vietnamese writes the decimal mark as a comma, so every label,
 * narration line and statistic formats its decimals here. Pseudocode and values a learner types
 * as code keep the point.
 */

/**
 * An already formatted number with its decimal point turned into a comma: `1.50e−3` becomes
 * `1,50e−3`. The text must hold one number without digit grouping.
 * @param {string} text
 */
export const decimalComma = (text) => text.replace('.', ',');

/**
 * A number with a decimal comma: in full, or with exactly `digits` decimals.
 * @param {number} x
 * @param {number} [digits]
 */
export const formatNumber = (x, digits) =>
  decimalComma(digits === undefined ? String(x) : x.toFixed(digits));

/**
 * A number with a decimal comma and at most `digits` decimals: 240 stays `240`, 66.667 is `66,67`.
 * @param {number} x
 * @param {number} [digits]
 */
export const formatRounded = (x, digits = 2) =>
  formatNumber(Math.round(x * 10 ** digits) / 10 ** digits);

/**
 * A whole number with its digits in groups of three, apart by no-break spaces: `1 234 567`.
 * @param {number} x
 */
export const groupDigits = (x) => x.toLocaleString('en-US').replaceAll(',', '\u00a0');

/**
 * Joins formatted numbers into a list such as a coordinate pair. A semicolon separates them once
 * any of them holds a decimal comma, so `(3; 1,5)` cannot be read as three numbers.
 * @param {string[]} parts
 */
export const joinNumbers = (parts) =>
  parts.join(parts.some((part) => part.includes(',')) ? '; ' : ', ');
