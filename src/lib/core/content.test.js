import { describe, it, expect, vi } from 'vitest';
import { lesson } from '#lib/curriculum/index.server.js';
import { checkMinimums, validateLesson } from './content-schema.js';
import { renderLesson } from './render-content.server.js';
import { matchOrder } from './practice-state.js';
import { looseRounding, optionsNamedByPlace, unnamedPi } from './content-guards.js';

/**
 * Every written lesson, validated against the content schema and the per-kind
 * minimums. One eager glob keeps this a single fast Node test.
 */
const contents = /** @type {Record<string, unknown>} */ (
  import.meta.glob('/src/lib/lessons/*/*/*/*/content.vi.js', { eager: true, import: 'default' })
);

/** Keys only: the widget modules are never loaded here. */
const svelteFiles = Object.keys(import.meta.glob('/src/lib/lessons/*/*/*/*/*.svelte')).filter(
  (path) => !path.split('/').includes('_shared'),
);

const PREFIX = '/src/lib/lessons/';

/**
 * Exercises whose hints or solution rightly say "thứ nhất", "đầu" or "cuối":
 * the words point at something with a fixed order, never at a shuffled option.
 * Keyed by lesson folder, subject first, and 0-based practice index.
 * @type {Record<string, string>}
 */
const PLACE_IS_FIXED = {
  'toan/lop-1/on-tap-hoc-ki-1/bai-19-on-tap-hinh-hoc#10': 'the second sentence of the prompt',
  'toan/lop-8/tu-giac/luyen-tap-chung-trang-56#10': 'the second worked example of the lesson',
  'toan/lop-10/chuyen-de-he-phuong-trinh-bac-nhat-ba-an/cd-bai-1-he-phuong-trinh-bac-nhat-ba-an#6':
    'equations of the system in the prompt',
  'toan/lop-10/chuyen-de-he-phuong-trinh-bac-nhat-ba-an/cd-bai-1-he-phuong-trinh-bac-nhat-ba-an#7':
    'equations of the system in the prompt',
  'toan/lop-10/chuyen-de-he-phuong-trinh-bac-nhat-ba-an/cd-bai-tap-cuoi-chuyen-de-1#10':
    'equations of the system in the prompt',
  'toan/lop-9/phuong-trinh-va-he-hai-phuong-trinh-bac-nhat-hai-an/bai-2-giai-he-hai-phuong-trinh-bac-nhat-hai-an#2':
    'equations of the system in the prompt',
  'toan/lop-9/phuong-trinh-va-he-hai-phuong-trinh-bac-nhat-hai-an/bai-tap-cuoi-chuong-1#3':
    'equations of the system in the prompt',
  'toan/lop-9/phuong-trinh-va-he-hai-phuong-trinh-bac-nhat-hai-an/luyen-tap-chung-trang-19#2':
    'equations of the system in the prompt',
  'toan/lop-9/phuong-trinh-va-he-hai-phuong-trinh-bac-nhat-hai-an/luyen-tap-chung-trang-19#3':
    'equations of the system in the prompt',
  'toan/lop-9/phuong-trinh-va-he-hai-phuong-trinh-bac-nhat-hai-an/luyen-tap-chung-trang-19#11':
    'equations of the system in the prompt',
  'hoa-hoc/lop-12/so-luoc-ve-day-kim-loai-chuyen-tiep-thu-nhat-va-phuc-chat/dai-cuong-ve-kim-loai-chuyen-tiep-day-thu-nhat#0':
    'the first transition series is the name of the series',
  'hoa-hoc/lop-12/so-luoc-ve-day-kim-loai-chuyen-tiep-thu-nhat-va-phuc-chat/on-tap-chuong-8#2':
    'the first transition series is the name of the series',
};

/** @param {string} path */
const lessonDir = (path) => path.slice(PREFIX.length, path.lastIndexOf('/'));

const entries = Object.entries(contents).map(([path, content]) => {
  const dir = lessonDir(path);
  const [subject, g, c, b] = dir.split('/');
  const files = svelteFiles.filter((f) => lessonDir(f) === dir).map((f) => f.split('/').pop());
  return {
    dir,
    content,
    meta: lesson(subject, g, c, b),
    grade: Number(g.replace(/^lop-/, '')),
    hasWidget: files.includes('widget.svelte'),
    extraWidgets: files.flatMap((f) => {
      const m = /^(.+)\.widget\.svelte$/.exec(f ?? '');
      return m ? [m[1]] : [];
    }),
  };
});

describe('lesson content', () => {
  it('finds every written lesson', () => {
    expect(entries.length).toBeGreaterThanOrEqual(1326);
  });

  it('maps every lesson folder with files to a curriculum lesson', () => {
    const orphans = entries.filter((e) => !e.meta).map((e) => e.dir);
    expect(orphans, 'content.vi.js outside the curriculum').toEqual([]);
    const withContent = new Set(entries.map((e) => e.dir));
    const loose = [...new Set(svelteFiles.map(lessonDir))].filter((d) => !withContent.has(d));
    expect(loose, 'widgets without content.vi.js').toEqual([]);
  });

  for (const e of entries) {
    if (!e.meta) continue;
    const kind = e.meta.kind;
    it(`${e.dir} (${kind}) matches the schema and minimums`, () => {
      const errors = validateLesson(e.content);
      expect(errors, errors.join('\n')).toEqual([]);
      const content = /** @type {import('./content-schema.js').LessonContent} */ (e.content);
      const missing = checkMinimums(content, {
        kind,
        grade: e.grade,
        hasWidget: e.hasWidget,
        extraWidgets: e.extraWidgets,
      });
      expect(missing, missing.join('\n')).toEqual([]);
      // KaTeX renders a parse error as red source text instead of throwing, so
      // look for its error markup in the prerendered lesson.
      // KaTeX reports LaTeX-incompatible input through console.warn; any such
      // warning (Vietnamese letters are already allowed) fails the lesson.
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      /** @type {string[]} */
      let strict;
      let rendered;
      let page;
      try {
        page = renderLesson(content);
        rendered = JSON.stringify(page);
        strict = warn.mock.calls.map((args) => args.join(' '));
      } finally {
        warn.mockRestore();
      }
      expect(strict, 'TeX that KaTeX strict mode warns about').toEqual([]);
      const broken = [...rendered.matchAll(/katex-error[^>]*title=\\"([^"\\]*)/g)].map((m) => m[1]);
      expect(broken, 'TeX that KaTeX cannot parse').toEqual([]);
      /** @param {(ex: import('./content-schema.js').Exercise, i: number) => string[]} guard */
      const found = (guard) =>
        content.practice.flatMap((ex, i) => guard(ex, i).map((text) => `practice[${i}]: ${text}`));
      // Choice options are shown in a seeded order, so nothing may name one by its place.
      const placed = found((ex, i) =>
        `${e.dir}#${i}` in PLACE_IS_FIXED ? [] : optionsNamedByPlace(ex),
      );
      expect(placed, 'text that names an option by its position').toEqual([]);
      expect(found(looseRounding), 'tolerance that accepts a wrongly rounded answer').toEqual([]);
      expect(found(unnamedPi), 'prompt that leaves the value of π open').toEqual([]);
      // The right column is shown in a seeded order taken from the rendered
      // exercise; no left item may sit level with its partner.
      page.practice.forEach((ex, i) => {
        if (ex.type !== 'match') return;
        const order = matchOrder(ex);
        const across = ex.pairs.filter(([l, r]) => order[l] === r);
        expect(across, `practice[${i}] pairs that read straight across`).toEqual([]);
      });
    });
  }
});
