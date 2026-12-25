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
});
