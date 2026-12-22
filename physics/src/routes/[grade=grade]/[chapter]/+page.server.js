// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
import { error } from '@sveltejs/kit';
import { errorPage } from '#lib/core/copy.vi.js';
import { chapter } from '#lib/curriculum/index.js';

/** @typedef {import('#lib/core/content-schema.js').LessonContent} LessonContent */

/** Written lesson content; server only, so none of it ships with the hub. */
const contents = /** @type {Record<string, LessonContent>} */ (
  import.meta.glob('/src/lib/lessons/*/*/*/content.vi.js', { eager: true, import: 'default' })
);

/**
 * The number of exercises in each written lesson of the chapter, by lesson slug.
 * @type {import('./$types').PageServerLoad}
 */
export function load({ params }) {
  const c = chapter(params.grade, params.chapter);
  if (!c) error(404, errorPage.notFound);
  /** @type {Record<string, number>} */
  const practiceCounts = {};
  for (const { slug } of c.lessons) {
    const content = contents[`/src/lib/lessons/${params.grade}/${c.slug}/${slug}/content.vi.js`];
    if (content) practiceCounts[slug] = content.practice.length;
  }
  return { practiceCounts };
}
