/**
 * Practice progress a viewer has saved: the indices of the solved questions of each lesson's
 * practice block, kept in localStorage. Storage is a convenience, so nothing here throws when it
 * is blocked, full or holds something else. Read it after mount only, or hydration would not
 * match the prerendered HTML.
 */

/**
 * The prefix is the name of the separate site these lessons came from. Both are served from one
 * origin, so keeping it keeps the progress learners saved there; do not rename it.
 * @param {string} id The practice block's id, which is its lesson's slug.
 */
const storageKey = (id) => `mtinformatics:practice:${id}`;

/**
 * Indices of the solved questions, each once and within the block.
 * @param {string} id
 * @param {number} total How many questions the block has.
 * @returns {number[]}
 */
export function loadSolved(id, total) {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey(id)) ?? '[]');
    return Array.isArray(raw)
      ? [...new Set(raw)].filter((i) => Number.isInteger(i) && i >= 0 && i < total)
      : [];
  } catch {
    return [];
  }
}

/**
 * Saves the solved questions; an empty list removes the entry.
 * @param {string} id
 * @param {number[]} solved
 */
export function saveSolved(id, solved) {
  try {
    if (solved.length === 0) localStorage.removeItem(storageKey(id));
    else localStorage.setItem(storageKey(id), JSON.stringify(solved));
  } catch {
    // Private windows and blocked storage: progress lasts until reload.
  }
}
