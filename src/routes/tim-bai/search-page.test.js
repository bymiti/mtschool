import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { lessonPath } from '#lib/curriculum/index.js';
import { grades } from '#lib/curriculum/index.server.js';
import { lessonRows, searchLessons } from '#lib/core/lesson-search.js';
import LessonSearchPage from '#lib/core/lesson-search-page.svelte';
import { SUBJECTS } from '#lib/core/subjects.js';
import { chapters as topics } from '#lib/dsa/curriculum/index.js';
import { lessonPath as dsaLessonPath } from '#lib/dsa/lessons/paths.js';
import { grade as matchGrade } from '../../params/grade.js';
import { subject as matchSubject } from '../../params/subject.js';
import { load } from './+page.server.js';

const { index } = /** @type {{ index: import('#lib/core/lesson-search.js').IndexSubject[] }} */ (
  load(/** @type {any} */ ({}))
);
const rows = lessonRows(index);

/**
 * The server-rendered page without comments, its white space collapsed.
 * @param {{ query?: string, subject?: import('#lib/core/subjects.js').SubjectSlug | '' }} [props]
 */
const html = (props = {}) =>
  render(LessonSearchPage, { props: { index, ...props } })
    .body.replace(/<!--.*?-->/g, '')
    .replace(/\s+/g, ' ');

describe('lesson search page', () => {
  it('owns /tim-bai/: no subject or class takes the slug', () => {
    expect(matchSubject('tim-bai')).toBeUndefined();
    expect(matchGrade('tim-bai')).toBeUndefined();
  });

  it('indexes every textbook and algorithm lesson under its own path', () => {
    const textbook = SUBJECTS.flatMap(({ slug: s }) =>
      grades(s).flatMap((g) =>
        g.chapters.flatMap((c) => c.lessons.map((l) => lessonPath(s, g.grade, c.slug, l.slug))),
      ),
    );
    const extension = topics.flatMap((c) =>
      c.lessons.map((l) => dsaLessonPath({ topic: c.slug, slug: l.slug })),
    );
    expect(rows.map((r) => r.path)).toEqual([...textbook, ...extension]);
    expect(new Set(rows.map((r) => r.path)).size).toBe(rows.length);
  });

  it('numbers every lesson titled "Bài N", the lettered ones included', () => {
    const labelled = rows.filter((r) => /^Bài \d/.test(r.title));
    expect(labelled.length).toBeGreaterThan(1000);
    expect(labelled.filter((r) => r.number === null).map((r) => r.title)).toEqual([]);
  });

  it('finds one number in several subjects, which the filter narrows to one', () => {
    const subjects = new Set(searchLessons(rows, 'bai 24 lop 8').map((r) => r.subject));
    expect(subjects.size).toBeGreaterThan(1);
    const one = searchLessons(rows, 'bai 24 lop 8', 'khoa-hoc-tu-nhien');
    expect(one.map((r) => [r.subject, r.grade, r.number])).toEqual([['khoa-hoc-tu-nhien', 8, 24]]);
  });

  it('prerenders the field and the subject list with a hint and no result', () => {
    const body = html();
    expect(body).toContain('type="search"');
    expect(body).toContain('Tất cả các môn');
    for (const s of SUBJECTS) expect(body).toContain(`value="${s.slug}"`);
    const example = /ví dụ (?:"|&quot;)(.+?)(?:"|&quot;)/.exec(body)?.[1] ?? '';
    expect(searchLessons(rows, example, 'toan')).not.toEqual([]);
    for (const r of rows.slice(0, 5)) expect(body).not.toContain(r.path);
  });

  it('names the subject and the grade of each result', () => {
    const body = html({ query: 'bài 24 lớp 8' });
    expect(body).toContain('Toán · Lớp 8');
    expect(body).toContain('Khoa học tự nhiên · Lớp 8');
    expect(html({ query: 'bài 24 lớp 8', subject: 'toan' })).not.toContain(
      'Khoa học tự nhiên · Lớp 8',
    );
  });

  it('names the extension in place of a grade for an algorithm lesson', () => {
    expect(html({ query: topics[0].lessons[0].title })).toContain(
      'Tin học · Chuyên sâu: thuật toán',
    );
  });
});
