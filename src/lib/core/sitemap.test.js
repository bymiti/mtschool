import { describe, expect, it } from 'vitest';
import { lessonPath } from '#lib/curriculum/index.js';
import { grades, lessonStatus, strands } from '#lib/curriculum/index.server.js';
import { chapters as topics } from '#lib/dsa/curriculum/index.js';
import { sitemapPaths, sitemapXml } from './sitemap.js';
import { SUBJECTS } from './subjects.js';

const lessons = SUBJECTS.flatMap(({ slug: s }) =>
  grades(s).flatMap((g) =>
    g.chapters.flatMap((c) =>
      c.lessons.map((l) => ({
        path: lessonPath(s, g.grade, c.slug, l.slug),
        live: lessonStatus(s, g.grade, c.slug, l.slug) === 'live',
      })),
    ),
  ),
);
const live = lessons.filter((l) => l.live);

describe('sitemap', () => {
  const paths = sitemapPaths();

  it('lists one page of every kind', () => {
    for (const p of [
      '/',
      '/tim-bai/',
      '/thuat-ngu/',
      '/thuat-ngu/tin-hoc/',
      '/lop-1/',
      '/lop-12/',
      '/toan/',
      '/khoa-hoc-tu-nhien/lop-6/',
      '/khoa-hoc-tu-nhien/mo-dau-do-luong/',
      '/tin-hoc/chuyen-sau/',
      '/tin-hoc/chuyen-sau/searching/',
      '/tin-hoc/chuyen-sau/searching/binary-search/',
    ]) {
      expect(paths, p).toContain(p);
    }
  });

  it('lists every written lesson and no unwritten one', () => {
    const listed = new Set(paths);
    expect(lessons.filter((l) => listed.has(l.path) !== l.live)).toEqual([]);
  });

  it('lists each page once, and nothing else', () => {
    const count = {
      single: 3, // home, search, glossary
      glossaries: SUBJECTS.length,
      classes: 12,
      subjects: SUBJECTS.length,
      grades: SUBJECTS.reduce((n, s) => n + grades(s.slug).length, 0),
      chapters: SUBJECTS.flatMap((s) => grades(s.slug).flatMap((g) => g.chapters)).length,
      strands: SUBJECTS.reduce((n, s) => n + strands(s.slug).length, 0),
      lessons: live.length,
      extension: 1 + topics.length + topics.flatMap((c) => c.lessons).length,
    };
    expect(count).toEqual({
      single: 3,
      glossaries: 6,
      classes: 12,
      subjects: 6,
      grades: 35,
      chapters: 374,
      strands: 73,
      lessons: 1326,
      extension: 1 + 34 + 186,
    });
    expect(paths).toHaveLength(Object.values(count).reduce((a, b) => a + b, 0));
    expect(new Set(paths).size).toBe(paths.length);
    for (const p of paths) expect(p).toMatch(/^\/(?:[a-z0-9-]+\/)*$/);
  });

  it('writes one url element per address', () => {
    const xml = sitemapXml(['https://example.com/a/', 'https://example.com/b/']);
    expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>/);
    expect(xml.match(/<url><loc>/g)).toHaveLength(2);
    expect(xml).toContain('<loc>https://example.com/b/</loc>');
  });
});
