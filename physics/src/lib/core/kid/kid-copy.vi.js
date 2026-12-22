// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
/** Strings of the grade 1-5 lesson layout: what "Nghe" says around the text, its notes, and the jump links. */

/** A gap to fill in, written as `...`. */
export const blank = 'chỗ trống';

/** The box glyph `□`, a gap for one digit or number. */
export const emptyBox = 'ô trống';

/** The dots of an option that is a list going on, `0; 1; 2; ...`. */
export const andSoOn = 'vân vân';

/** Shown instead of speaking when the device has no Vietnamese voice; for the parent. */
export const noVoice =
  'Máy chưa có giọng đọc tiếng Việt. Ba mẹ tìm "giọng nói" trong Cài đặt để tải thêm.';

/** Before the two columns of a match exercise. */
export const matchSides = { left: 'Bên trái', right: 'Bên phải' };

/**
 * Names of the signs that stand alone as an option or item: a voice skips a
 * bare `<`, which would leave the child with nothing to choose from.
 * @type {Record<string, string>}
 */
export const signNames = {
  '>': 'lớn hơn',
  '<': 'bé hơn',
  '=': 'bằng',
  '+': 'cộng',
  '−': 'trừ',
  '-': 'trừ',
  '×': 'nhân',
  ':': 'chia',
  '÷': 'chia',
  '%': 'phần trăm',
};

/** Read-aloud name of a part of an exercise or example, so every button on the page has its own. @param {string} what @param {string} owner */
export const partOf = (what, owner) => `${what}, ${owner}`;

export const jumpLinks = 'Đi nhanh đến';
