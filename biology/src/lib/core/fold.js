// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
/**
 * Folds Vietnamese text for diacritic-insensitive search: lower case, tone
 * marks and other diacritics dropped, đ → d, runs of spaces collapsed.
 * "Số hữu tỉ" and "so huu ti" fold to the same string.
 * @param {string} text
 */
export function fold(text) {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * `fold` for search fields: also takes the two spellings of a syllable that is
 * one consonant and i or y for the same (`định lý` and `định lí`, `tỷ lệ` and
 * `tỉ lệ`). `uy`, `ay` and `ây` are other sounds and keep their y. Use it on
 * both the text searched and the query.
 * @param {string} text
 */
export function searchFold(text) {
  return fold(text).replace(/(?<![\p{L}\p{N}])([b-df-hj-np-tv-z])y(?![\p{L}\p{N}])/gu, '$1i');
}
