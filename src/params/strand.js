import toan from '#lib/curriculum/toan/strands.json' with { type: 'json' };
import khoaHocTuNhien from '#lib/curriculum/khoa-hoc-tu-nhien/strands.json' with { type: 'json' };
import vatLi from '#lib/curriculum/vat-li/strands.json' with { type: 'json' };
import hoaHoc from '#lib/curriculum/hoa-hoc/strands.json' with { type: 'json' };
import sinhHoc from '#lib/curriculum/sinh-hoc/strands.json' with { type: 'json' };
import tinHoc from '#lib/curriculum/tin-hoc/strands.json' with { type: 'json' };

// The small generated slug lists, not the curriculum accessors: matchers ship to
// every page, and the full curriculum would come with them. The import
// attribute lets Node load this file directly, outside Vite.
const known = new Set([...toan, ...khoaHocTuNhien, ...vatLi, ...hoaHoc, ...sinhHoc, ...tinHoc]);

/**
 * Matches a strand route segment (`so-hoc`, `co-hoc`, ...) of any subject. A
 * matcher cannot see the subject segment, so the page load answers 404 for a
 * strand that belongs to another subject.
 * @param {string} param
 * @returns {string | undefined}
 */
export function strand(param) {
  return known.has(param) ? param : undefined;
}
