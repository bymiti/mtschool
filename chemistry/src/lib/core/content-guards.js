// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
/**
 * Wording and marking rules for written exercises that the schema cannot
 * express. Pure functions, each returning the problems it found (an empty array
 * when there are none), so `content.test.js` can run them over every lesson.
 */

/** @typedef {import('./content-schema.js').Exercise} Exercise */

/** Words that can only mean an option, so a prompt may not place them either. */
const OPTION_WORD = 'lựa chọn|phương án|đáp án|nguyên nhân';

/** "ý" as a statement, not the end of "gợi ý" or "chú ý". */
const IDEA = '(?<!(?:gợi|chú|lưu|để|đồng)\\s)ý';

/** Nouns the lessons use for the options of a choice or multi exercise. */
const OPTION_NOUN = `${OPTION_WORD}|phát biểu|khẳng định|mệnh đề|câu|ví dụ|việc(?: làm)?|biện pháp|nội dung|ứng dụng|nguyên tắc|điều kiện|phản ứng|phương trình|nhận xét|cặp|đẳng thức|tỉ lệ thức|dãy|bảng|hệ|tổng|sự kiện|biến cố|cách viết|cách vẽ|${IDEA}`;

/**
 * A place after the noun: "khẳng định thứ hai", "ba phát biểu đầu", "hai đẳng
 * thức cuối". "đầu" and "cuối" also start other words ("đầu tư", "cuối năm"),
 * which are left alone.
 */
const PLACE =
  '\\s+(?:thứ\\s+(?:nhất|hai|ba|tư|bốn|năm|sáu|bảy|tám|chín|mười|\\d+)' +
  '|đầu(?!\\s+(?:tư|vào|ra|mút|cơ|bếp|đề|óc|năm|tháng|tuần|kì|ngày|giờ))' +
  '|cuối(?!\\s+(?:năm|tháng|tuần|kì|ngày|giờ|chương|bài)))';

/** An option called by a number, as if the options were numbered: "khẳng định 2", "ý (3)". */
const NUMBERED =
  '(?:lựa chọn|phương án|phát biểu|khẳng định|mệnh đề|nhận xét|' +
  IDEA +
  ')\\s+(?:số\\s+)?(?:\\d(?![\\d.,]*\\d)|\\(\\d\\))';

/** An option called by a letter: "phương án A", "Đáp án B". The letter is a capital. */
const LETTERED = /(?<!\p{L})(?:lựa chọn|phương án|đáp án)\s+\(?[A-F](?![\p{L}\d'])/u;
const lettered = (/** @type {string} */ text) =>
  LETTERED.test(text.replace(/(?:lựa chọn|phương án|đáp án)/giu, (noun) => noun.toLowerCase()));

const REST_IN_ORDER = '(?:lựa chọn|phương án)\\s+còn lại\\s+lần lượt';

/** @param {string} noun */
const byPlace = (noun) =>
  new RegExp(`(?<!\\p{L})(?:(?:${noun})${PLACE}|${NUMBERED}|${REST_IN_ORDER})(?!\\p{L})`, 'iu');

const OPTION_BY_PLACE = byPlace(OPTION_NOUN);
const OPTION_WORD_BY_PLACE = byPlace(OPTION_WORD);

/**
 * Text that names an option by where it sits. Options are shown in a
 * shuffled order, so such a sentence points at the wrong statement; it has
 * to quote the option instead. The wording alone decides, whatever the order
 * happens to be today. A prompt may speak of "phương trình thứ nhất" of a system
 * it shows, so there only the words that always mean an option are checked.
 * @param {Exercise} ex
 * @returns {string[]}
 */
export function optionsNamedByPlace(ex) {
  if (ex.type !== 'choice' && ex.type !== 'multi') return [];
  return [
    ...[ex.prompt].filter((text) => OPTION_WORD_BY_PLACE.test(text) || lettered(text)),
    ...[...ex.hints, ex.solution].filter((text) => OPTION_BY_PLACE.test(text) || lettered(text)),
  ];
}

/** The digit names a prompt may ask to round to; longer names come first. */
const PLACE_UNITS = /** @type {[string, number][]} */ ([
  ['phần triệu', 1e-6],
  ['phần trăm nghìn', 1e-5],
  ['phần (?:mười|chục) nghìn', 1e-4],
  ['phần nghìn', 1e-3],
  ['phần trăm', 1e-2],
  ['phần mười', 1e-1],
  ['đơn vị', 1],
  ['trăm triệu', 1e8],
  ['chục triệu', 1e7],
  ['triệu', 1e6],
  ['trăm nghìn', 1e5],
  ['chục nghìn', 1e4],
  ['nghìn', 1e3],
  ['trăm', 1e2],
  ['chục', 10],
]).map(([name, unit]) => ({ re: new RegExp(`^${name}(?!\\p{L})`, 'iu'), unit }));

const COUNT_WORDS = /** @type {Record<string, number>} */ ({
  nhất: 1,
  một: 1,
  hai: 2,
  ba: 3,
  tư: 4,
  bốn: 4,
});

/** @param {string} word */
const countOf = (word) => COUNT_WORDS[word.toLowerCase()] ?? Number(word);

/**
 * The value of one unit of the digit a prompt asks to round to (0.01 for "làm
 * tròn đến hàng phần trăm"), or null when it names none.
 * @param {string} prompt
 * @returns {number | null}
 */
export function roundingUnit(prompt) {
  for (const m of prompt.matchAll(/(?:đến|tới)\s+(?:chữ số\s+)?hàng\s+/giu)) {
    const rest = prompt.slice(m.index + m[0].length);
    const place = PLACE_UNITS.find(({ re }) => re.test(rest));
    if (place) return place.unit;
  }
  const digits =
    /chữ số thập phân thứ\s+(nhất|hai|ba|tư|bốn|\d)(?!\p{L})/iu.exec(prompt) ??
    /chữ số thứ\s+(nhất|hai|ba|tư|bốn|\d)\s+(?:ở\s+)?sau dấu phẩy/iu.exec(prompt) ??
    /(?:đến|tới|lấy|giữ)\s+(một|hai|ba|bốn|\d)\s+chữ số\s+(?:thập phân|(?:ở\s+)?sau dấu phẩy)/iu.exec(
      prompt,
    );
  return digits ? 10 ** -countOf(digits[1]) : null;
}

/** Room for binary fractions, so half a unit written as 0.005 is not over 0.01 / 2. */
const SLACK = 1 + 1e-9;

/**
 * A number exercise that asks for a digit may accept at most half a unit of it:
 * a wider tolerance marks the neighbouring, wrongly rounded value correct.
 * @param {Exercise} ex
 * @returns {string[]}
 */
export function looseRounding(ex) {
  if (ex.type !== 'number' || ex.tolerance === undefined) return [];
  const unit = roundingUnit(ex.prompt);
  if (unit === null || ex.tolerance <= (unit / 2) * SLACK) return [];
  return [`tolerance ${ex.tolerance} is over half of ${unit}: ${ex.prompt}`];
}

const PI = /\\pi(?![A-Za-z])|π/u;
const APPROX = /\\approx|≈/u;
/** "dùng phím $\pi$", "lấy $\pi \approx 3{,}14$", "lấy π = 3,14". */
const PI_NAMED = /phím\s+\$?(?:\\pi|π)|(?:\\pi|π)\s*\$?\s*(?:\\approx|≈|=)\s*\$?\s*3/iu;

/**
 * A number exercise worked out with an approximate π must say which value to
 * use, unless the answer reached with 3,14 is accepted as well.
 * @param {Exercise} ex
 * @returns {string[]}
 */
export function unnamedPi(ex) {
  if (ex.type !== 'number' || PI_NAMED.test(ex.prompt)) return [];
  const texts = [...ex.hints, ex.solution];
  if (!texts.some((t) => PI.test(t)) || !texts.some((t) => APPROX.test(t))) return [];
  const raw = (ex.answer * 3.14) / Math.PI;
  const unit = roundingUnit(ex.prompt);
  const typed = unit === null ? raw : Math.round(raw / unit) * unit;
  const room = (ex.tolerance ?? 0) + 1e-9 * Math.max(1, Math.abs(ex.answer));
  if (Math.abs(typed - ex.answer) <= room) return [];
  return [`the prompt does not say which value of π to use: ${ex.prompt}`];
}
