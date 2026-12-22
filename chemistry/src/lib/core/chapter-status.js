// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
/**
 * Badge status of a chapter from how many of its lessons are live: `live` only
 * when every lesson is written, `partial` when some are, `stub` when none are.
 * @param {number} live
 * @param {number} total
 * @returns {'live' | 'partial' | 'stub'}
 */
export function chapterStatus(live, total) {
  if (live <= 0) return 'stub';
  return live >= total ? 'live' : 'partial';
}

/**
 * Whether authoring badges say anything: once every lesson of a chapter is
 * live, an "Đã có" on each of them is noise.
 * @param {number} live
 * @param {number} total
 */
export function showsAuthoringStatus(live, total) {
  return chapterStatus(live, total) !== 'live';
}
