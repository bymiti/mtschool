// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
/**
 * Pure answer checking for practice exercises. DOM-free so it runs in Node
 * tests and in the browser alike.
 *
 * Responses by exercise type:
 * - `number`, `fraction`, `text`: the raw string the learner typed.
 * - `choice`, `count`: the picked index or number.
 * - `multi`: the picked option indices.
 * - `order`: item indices in the order the learner arranged them.
 * - `match`: `[leftIndex, rightIndex]` pairs.
 */

import { gcd } from '#lib/numtheory-engine/index.js';

/** @typedef {import('./content-schema.js').Exercise} Exercise */

/**
 * - `correct`: the answer is right.
 * - `empty`: nothing was answered yet.
 * - `incomplete`: some of a multi-part answer is missing (unmatched pairs).
 * - `invalid`: the input could not be read as the expected form.
 * - `unit`: the value is right but a different unit was written.
 * - `not-simplest`: the fraction is equal but not in lowest terms.
 * - `negative-denominator`: the fraction is equal but written with a
 *   negative denominator (`1/-4`), where lowest terms are asked for.
 * - `not-fraction`: a decimal equal to the fraction (`0,3` for 3/10), where
 *   lowest terms are asked for, so a fraction must be written.
 * - `case`: the letters of a case-sensitive text answer are right but
 *   an upper or lower case letter is not (`Co` for the formula `CO`). Shown as
 *   'Đúng chữ, nhưng em kiểm tra lại chữ hoa, chữ thường.'
 * - `wrong`: a readable, complete answer that is not right.
 * @typedef {'correct' | 'empty' | 'incomplete' | 'invalid' | 'unit' | 'not-simplest' | 'negative-denominator' | 'not-fraction' | 'case' | 'wrong'} CheckReason
 */

/** @typedef {{ correct: boolean, reason: CheckReason }} CheckResult */

const MINUS_RE = /[\u2212\u2013\u2014]/g;
// JS `\s` already covers no-break and thin spaces.
const SPACE_RE = /\s+/g;
const SUPERSCRIPTS = /** @type {Record<string, string>} */ ({ '²': '2', '³': '3', '¹': '1' });
// Marks joining the factors of a compound unit: `N.m`, `N*m`, `N⋅m` all mean `N·m`.
const UNIT_PRODUCT_RE = /[.*\u00b7\u2022\u2219\u22c5]/g;
// Typographic apostrophes and primes a phone keyboard may insert for `'`.
const APOSTROPHE_RE = /[\u2018\u2019\u02bc\u2032\u00b4`]/g;

/**
 * Unit words a learner may type for a unit symbol, keyed by the word folded
 * (lower case, no diacritics, đ as d, no spaces or hyphens): `130 độ` answers
 * a `°` question, `5 đồng` a `đ` one, `25 phần trăm` a `%` one.
 * @type {Record<string, string>}
 */
const UNIT_WORDS = {
  do: '°',
  doc: '°c',
  d: 'đ',
  dong: 'đ',
  vnd: 'đ',
  phantram: '%',
  met: 'm',
  metvuong: 'm2',
  metkhoi: 'm3',
  xentimet: 'cm',
  xangtimet: 'cm',
  centimet: 'cm',
  xentimetvuong: 'cm2',
  xangtimetvuong: 'cm2',
  centimetvuong: 'cm2',
  xentimetkhoi: 'cm3',
  xangtimetkhoi: 'cm3',
  centimetkhoi: 'cm3',
  milimet: 'mm',
  milimetvuong: 'mm2',
  decimet: 'dm',
  dximet: 'dm',
  dexime: 'dm',
  decimetvuong: 'dm2',
  decimetkhoi: 'dm3',
  kilomet: 'km',
  kilometvuong: 'km2',
  gam: 'g',
  kilogam: 'kg',
  kilogram: 'kg',
  lit: 'l',
  mililit: 'ml',
  giay: 's',
  gio: 'h',
  kmgio: 'km/h',
  kilometgio: 'km/h',
  kilomettrengio: 'km/h',
  mgiay: 'm/s',
  mettrengiay: 'm/s',
  ohm: 'ω',
  om: 'ω',
  ty: 'ti',
  tydong: 'tidong',
};

/**
 * Short forms of the money units, as people say them: `1,03 tỉ` for
 * `1,03 tỉ đồng`. Keyed by the normalised unit an exercise asks for, so `triệu`
 * stands for `triệu đồng` but not for `triệu người`.
 * @type {Record<string, string>}
 */
const MONEY_SHORT = { tidong: 'ti', trieudong: 'trieu', nghindong: 'nghin' };

/** The micro sign; the Greek letter mu is folded into it. */
const MICRO = '\u00b5';

/** SI prefixes a learner may write in place of the expected one, as powers of ten. */
const PREFIX_POWERS = /** @type {Record<string, number>} */ ({
  n: -9,
  [MICRO]: -6,
  m: -3,
  c: -2,
  d: -1,
  k: 3,
  M: 6,
  G: 9,
});

/**
 * A milli or mega prefix on a unit where mixing the two up is a real mistake
 * (`mW` and `MW`). Units such as `mol`, `min`, `mm` or `mL` are left out: there
 * a capital M is only a keyboard capitalising the first letter.
 */
const MILLI_MEGA_RE =
  /(?<!\p{L})[mM](?=(?:W|A|V|J|N|T|C|F|H|Wh|VA|Hz|Wb|eV|Pa|Bq|Sv|Ω)(?!\p{L}))/gu;

/**
 * Whether two units differ only by milli against mega (`mA` and `MA`, `MW/m²`
 * and `mW/m²`).
 * @param {string} given
 * @param {string} expected
 */
function milliMegaMixUp(given, expected) {
  const [g, e] = [given, expected].map((unit) => tidyUnit(unit).replace(UNIT_PRODUCT_RE, '·'));
  return g !== e && g.replace(MILLI_MEGA_RE, 'm') === e.replace(MILLI_MEGA_RE, 'm');
}

/**
 * Whether two units are the same: equal once normalised, or the expected unit
 * starts with the micro sign and the learner typed an ASCII `u` for it (`uC`
 * for `µC`), as a keyboard without µ makes them do, or the learner left
 * `đồng` out of a large amount of money (`tỉ` for `tỉ đồng`). Case is ignored except
 * between milli and mega (`mW` is not `MW`).
 * @param {string} given
 * @param {string} expected
 */
export function sameUnit(given, expected) {
  if (milliMegaMixUp(given, expected)) return false;
  const g = normalizeUnit(given);
  const e = normalizeUnit(expected);
  if (g === e || g === MONEY_SHORT[e]) return true;
  return e.startsWith(MICRO) && g.startsWith('u') && MICRO + g.slice(1) === e;
}

/**
 * The ways to read a unit as an SI prefix plus a base symbol made of letters:
 * `cm` is `c` + `m` or a bare `cm`; `m` is only a bare `m`.
 * @param {string} unit
 * @returns {{ power: number; base: string }[]}
 */
function prefixSplits(unit) {
  const u = unit.trim().replace(/\u03bc/g, MICRO);
  if (!/^[A-Za-zΩ\u00b5]+$/u.test(u)) return [];
  const splits = [{ power: 0, base: u }];
  const head = u[0];
  if (u.length > 1 && head in PREFIX_POWERS)
    splits.push({ power: PREFIX_POWERS[head], base: u.slice(1) });
  return splits;
}

/**
 * Whether a value typed in a unit with another SI prefix than the expected one
 * (`44000 J` for `44 kJ`, `150 cm` for `1,5 m`) is the right quantity.
 * @param {number} value
 * @param {string} given
 * @param {string} expected
 * @param {(v: number) => boolean} close
 */
function rightAfterPrefix(value, given, expected, close) {
  for (const g of prefixSplits(given)) {
    for (const e of prefixSplits(expected)) {
      if (g.base === e.base && g.power !== e.power && close(value * 10 ** (g.power - e.power))) {
        return true;
      }
    }
  }
  return false;
}

/**
 * A unit without the marks that never change its meaning (spaces, `^`, a
 * trailing full stop, superscript digits, a second code point for `µ` or `Ω`),
 * its letter case kept.
 * @param {string} unit
 */
function tidyUnit(unit) {
  return unit
    .replace(/\u03bc/g, MICRO)
    .replace(/\u2126/g, '\u03a9')
    .replace(SPACE_RE, '')
    .replace(/[.!?;]+$/, '')
    .replace(/\^/g, '')
    .replace(/[²³¹]/g, (c) => SUPERSCRIPTS[c]);
}

/**
 * Normalises a unit for comparison: case, spaces, `^` and superscript digits
 * are ignored, so `cm²`, `cm^2` and `CM2` match, and a Vietnamese unit word
 * stands for its symbol (`độ` for `°`, `đồng` or `VND` for `đ`, `phần trăm`
 * for `%`, `xăng-ti-mét` for `cm`, `mét vuông` for `m²`, `ohm` or `ôm` for
 * `Ω`). A dot, star or dot operator between the factors of a compound unit
 * reads as the middle dot, so `N.m` matches `N·m`, and a trailing full stop is
 * dropped (`35 %.`). Any other unit word is compared without its diacritics, so
 * `te bao` matches `tế bào`. The Greek letter mu is read as the micro sign, so
 * `μm` matches `µm`.
 * @param {string} unit
 */
export function normalizeUnit(unit) {
  const u = tidyUnit(unit).toLowerCase();
  const folded = u.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
  return UNIT_WORDS[folded.replace(/[-./]/g, '')] ?? folded.replace(UNIT_PRODUCT_RE, '·');
}

/** One dot before exactly three digits: thousands first, a decimal second. */
const SINGLE_DOT_GROUP_RE = /^[1-9]\d{0,2}\.\d{3}$/;

/**
 * Reads the digits part of a number the Vietnamese way: `,` is the decimal
 * mark and `.` or a space groups thousands, so `3,5` is 3.5 and `70.000` or
 * `2.100` is a whole number. A single `.` is read as a decimal mark only where
 * it cannot be a thousands group (`3.5`, `0.125`, `12.34`, `1234.5`).
 * Repeated marks of one kind group thousands (`1.000.000`), and with both kinds
 * the last one is the decimal mark (`1.234,5` or `1,234.5`). Spaces may group
 * thousands (`1 000 000`).
 * @param {string} digits
 * @returns {number | null}
 */
function readDigits(digits) {
  let s = digits;
  if (/\s/.test(s)) {
    s = s.replace(SPACE_RE, ' ');
    if (!/^\d{1,3}(?: \d{3})+(?:[.,]\d+)?$/.test(s)) return null;
    s = s.replace(/ /g, '');
  }
  const dots = (s.match(/\./g) ?? []).length;
  const commas = (s.match(/,/g) ?? []).length;

  let intPart = s;
  let frac = '';
  /** @type {string | null} */
  let group = null;

  if (dots && commas) {
    const decimal = s.lastIndexOf('.') > s.lastIndexOf(',') ? '.' : ',';
    group = decimal === '.' ? ',' : '.';
    const at = s.lastIndexOf(decimal);
    if (s.indexOf(decimal) !== at) return null;
    intPart = s.slice(0, at);
    frac = s.slice(at + 1);
  } else if (dots === 1 && !commas && SINGLE_DOT_GROUP_RE.test(s)) {
    group = '.';
  } else if (dots + commas === 1) {
    const at = Math.max(s.indexOf('.'), s.indexOf(','));
    intPart = s.slice(0, at) || '0';
    frac = s.slice(at + 1);
  } else if (dots + commas > 1) {
    group = dots ? '.' : ',';
  }

  if (group) {
    const parts = intPart.split(group);
    if (!/^\d{1,3}$/.test(parts[0]) || parts.slice(1).some((p) => !/^\d{3}$/.test(p))) {
      return null;
    }
    intPart = parts.join('');
  }
  if (!/^\d+$/.test(intPart) || (frac !== '' && !/^\d+$/.test(frac))) return null;
  return Number(frac ? `${intPart}.${frac}` : intPart);
}

/**
 * Splits typed text into the sign, the digits part and an optional trailing
 * unit, or null when it does not start with a number.
 * @param {string} input
 */
function splitNumber(input) {
  const s = input.trim().replace(MINUS_RE, '-');
  const m = /^([+-]?)\s*((?:\d|[.,](?=\d))[\d.,\s]*?)\s*([^\d\s.,].*)?$/u.exec(s);
  if (!m) return null;
  const [, sign, digits, unit = ''] = m;
  if (!/\d$/.test(digits)) return null;
  return { negative: sign === '-', digits, unit: unit.trim() };
}

/**
 * Parses a typed number with an optional trailing unit.
 * @param {string} input
 * @returns {{ value: number, unit: string } | null}
 */
export function parseNumber(input) {
  const parts = splitNumber(input);
  if (!parts) return null;
  const value = readDigits(parts.digits);
  if (value === null) return null;
  return { value: parts.negative ? -value : value, unit: parts.unit };
}

/**
 * The second reading of a number `parseNumber` takes for grouped thousands
 * because of its single dot before three digits: `2.125` as 2.125. Null for
 * any other text. A group ending in 0 stays thousands, since `2.500` for
 * `2,5` is most often a unit not converted (2 500 g for 2,5 kg). Only an answer
 * asked to three decimals may end in 0 (`2.480`), and never in `.000`.
 * @param {string} input
 * @param {number} [tolerance] the tolerance of the answer
 * @returns {number | null}
 */
function dotAsDecimal(input, tolerance = 0) {
  const parts = splitNumber(input);
  if (!parts || !SINGLE_DOT_GROUP_RE.test(parts.digits)) return null;
  const threeDecimals = tolerance > 0 && tolerance <= 0.0005;
  if (parts.digits.endsWith(threeDecimals ? '.000' : '0')) return null;
  return parts.negative ? -Number(parts.digits) : Number(parts.digits);
}

/**
 * Parses `p/q`, a whole number, or a mixed number such as `1 1/2`.
 * Returns `[numerator, denominator]` exactly as written (mixed numbers become
 * improper fractions), or null.
 * @param {string} input
 * @returns {[number, number] | null}
 */
export function parseFraction(input) {
  const s = input.trim().replace(MINUS_RE, '-').replace(SPACE_RE, ' ');
  let m = /^([+-]?\d+)$/.exec(s);
  if (m) return [Number(m[1]), 1];
  m = /^([+-]?\d+) ?\/ ?([+-]?\d+)$/.exec(s);
  if (m) {
    const q = Number(m[2]);
    return q === 0 ? null : [Number(m[1]), q];
  }
  m = /^([+-]?)(\d+) (\d+) ?\/ ?(\d+)$/.exec(s);
  if (m) {
    const whole = Number(m[2]);
    const p = Number(m[3]);
    const q = Number(m[4]);
    if (q === 0 || p >= q) return null;
    const n = whole * q + p;
    return [m[1] === '-' ? -n : n, q];
  }
  return null;
}

/**
 * Lowest-terms test: numerator and denominator share no factor and the
 * denominator is positive.
 * @param {[number, number]} f
 */
export function isSimplest([p, q]) {
  return q > 0 && gcd(p, q) === 1;
}

/**
 * Folds everything `normalizeText` does except letter case.
 * @param {string} s
 */
function foldKeepingCase(s) {
  return s
    .replace(APOSTROPHE_RE, "'")
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(SPACE_RE, ' ')
    .trim()
    .replace(/\s*[.!?;]+$/, '');
}

/**
 * Folds case, diacritics (including đ), surrounding spaces, inner runs of
 * spaces and trailing sentence punctuation, so `Hình Vuông.` equals
 * `hinh vuong`. Typographic apostrophes and primes (`’`, `′`) fold to the
 * ASCII `'`, so `A’B’` equals `A'B'`.
 * @param {string} s
 */
export function normalizeText(s) {
  return foldKeepingCase(s).toLowerCase();
}

/**
 * Checks typed text against the accepted answers. In a case-sensitive exercise
 * an accepted answer with an upper-case letter (a formula such as `CO`) needs
 * that exact case; one all in lower case (a name) still ignores case.
 * @param {import('./content-schema.js').TextExercise} exercise
 * @param {string} response
 * @returns {CheckReason}
 */
function checkText({ accept, caseSensitive }, response) {
  const matches = accept.filter((a) => normalizeText(a) === normalizeText(response));
  if (matches.length === 0) return 'wrong';
  const exact = matches.some(
    (a) => !caseSensitive || !/\p{Lu}/u.test(a) || foldKeepingCase(a) === foldKeepingCase(response),
  );
  return exact ? 'correct' : 'case';
}

/** @param {unknown} v */
function isBlank(v) {
  return v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
}

/**
 * @param {CheckReason} reason
 * @returns {CheckResult}
 */
function result(reason) {
  return { correct: reason === 'correct', reason };
}

/** @param {unknown} v @returns {number[] | null} */
function indexList(v) {
  return Array.isArray(v) && v.every((x) => Number.isInteger(x))
    ? /** @type {number[]} */ (v)
    : null;
}

/**
 * Checks a learner's response against an exercise.
 * @param {Exercise} exercise
 * @param {unknown} response
 * @returns {CheckResult}
 */
export function checkAnswer(exercise, response) {
  switch (exercise.type) {
    case 'number': {
      if (isBlank(response)) return result('empty');
      if (typeof response !== 'string' && typeof response !== 'number') return result('invalid');
      const parsed =
        typeof response === 'number' ? { value: response, unit: '' } : parseNumber(response);
      if (!parsed || !Number.isFinite(parsed.value)) return result('invalid');
      // The slack keeps binary noise from deciding a value right on the
      // tolerance boundary (18,84 for 18,85 ± 0,01).
      const slack = 1e-9 * Math.max(1, Math.abs(exercise.answer));
      const tol = (exercise.tolerance ?? 0) + slack;
      /** @param {number} v */
      const near = (v) => Math.abs(v - exercise.answer) <= tol;
      const decimal =
        typeof response === 'string' ? dotAsDecimal(response, exercise.tolerance) : null;
      const readings = decimal === null ? [parsed.value] : [parsed.value, decimal];
      const close = readings.some(near);
      if (parsed.unit !== '') {
        if (!exercise.unit) return result('invalid');
        if (!sameUnit(parsed.unit, exercise.unit)) {
          // A value right only after converting the prefix is still not the
          // answer asked for, but the learner learns that only the unit is off.
          const { unit } = exercise;
          const converted = readings.some((v) => rightAfterPrefix(v, parsed.unit, unit, near));
          return result(close || converted ? 'unit' : 'wrong');
        }
      }
      return result(close ? 'correct' : 'wrong');
    }
    case 'fraction': {
      if (isBlank(response)) return result('empty');
      if (typeof response !== 'string') return result('invalid');
      const f = parseFraction(response);
      const [p, q] = exercise.answer;
      if (!f) {
        const decimal = parseNumber(response);
        if (!decimal || decimal.unit !== '' || !Number.isFinite(decimal.value)) {
          return result('invalid');
        }
        /** @param {number | null} v */
        const equal = (v) => v !== null && Math.abs(v * q - p) <= 1e-9 * Math.max(1, Math.abs(p));
        if (!equal(decimal.value) && !equal(dotAsDecimal(response))) return result('wrong');
        return result(exercise.simplest ? 'not-fraction' : 'correct');
      }
      if (f[0] * q !== p * f[1]) return result('wrong');
      if (exercise.simplest && f[1] < 0) return result('negative-denominator');
      if (exercise.simplest && !isSimplest(f)) return result('not-simplest');
      return result('correct');
    }
    case 'choice':
    case 'count': {
      if (response === undefined || response === null) return result('empty');
      if (!Number.isInteger(response)) return result('invalid');
      return result(response === exercise.answer ? 'correct' : 'wrong');
    }
    case 'multi': {
      const picked = indexList(response);
      if (!picked) return result(isBlank(response) ? 'empty' : 'invalid');
      if (picked.length === 0) return result('empty');
      const want = new Set(exercise.answers);
      const got = new Set(picked);
      const same = got.size === want.size && [...got].every((i) => want.has(i));
      return result(same ? 'correct' : 'wrong');
    }
    case 'text': {
      if (isBlank(response)) return result('empty');
      if (typeof response !== 'string') return result('invalid');
      return result(checkText(exercise, response));
    }
    case 'order': {
      const got = indexList(response);
      if (!got) return result(isBlank(response) ? 'empty' : 'invalid');
      if (got.length !== exercise.answer.length) return result('incomplete');
      return result(got.every((v, i) => v === exercise.answer[i]) ? 'correct' : 'wrong');
    }
    case 'match': {
      if (isBlank(response)) return result('empty');
      if (!Array.isArray(response)) return result('invalid');
      /** @type {Map<number, number>} */
      const given = new Map();
      for (const pair of response) {
        if (!Array.isArray(pair) || pair.length !== 2 || !pair.every(Number.isInteger)) {
          return result('invalid');
        }
        given.set(pair[0], pair[1]);
      }
      if (given.size === 0) return result('empty');
      if (given.size < exercise.left.length) return result('incomplete');
      const ok = exercise.pairs.every(([l, r]) => given.get(l) === r);
      return result(ok ? 'correct' : 'wrong');
    }
  }
}
