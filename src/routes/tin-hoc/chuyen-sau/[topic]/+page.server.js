import { error } from '@sveltejs/kit';
import { t } from '#lib/dsa/i18n/index.js';
import { lessonCard, lessonsByTopic } from '#lib/dsa/lessons/registry.js';

/** @type {import('./$types').EntryGenerator} */
export function entries() {
  return t().topicOrder.map((topic) => ({ topic }));
}

/** @type {import('./$types').PageServerLoad} */
export function load({ params }) {
  if (!Object.hasOwn(t().topics, params.topic)) error(404, t().notFound.title);
  const written = lessonsByTopic(params.topic).map((l) => ({
    ...lessonCard(l),
    questions: l.practice?.length ?? 0,
  }));
  return { topic: params.topic, written };
}
