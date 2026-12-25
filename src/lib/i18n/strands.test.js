import { describe, expect, it } from 'vitest';
import { SUBJECTS } from '#lib/core/subjects.js';
import { strands as curriculumStrands } from '#lib/curriculum/index.server.js';
import { strands } from './strands.vi.js';

describe('strand labels', () => {
  it.each(SUBJECTS.map((s) => s.slug))('names exactly the strands of %s', (subject) => {
    const used = curriculumStrands(subject).map((s) => s.slug);
    expect(Object.keys(strands[subject]).sort()).toEqual([...used].sort());
    for (const slug of used) expect(strands[subject][slug].title.trim(), slug).not.toBe('');
  });

  it('describes a strand of Khoa học tự nhiên apart from the one in lớp 10-12', () => {
    for (const subject of ['vat-li', 'hoa-hoc', 'sinh-hoc']) {
      for (const [slug, { blurb }] of Object.entries(strands[subject])) {
        expect(blurb, `${subject}/${slug}`).not.toBe(strands['khoa-hoc-tu-nhien'][slug]?.blurb);
      }
    }
  });
});
