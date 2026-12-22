<!-- Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again. -->
<script>
  import { resolve } from '$app/paths';
  import { t } from '#lib/i18n/index.js';
  import SiteShell from './site-shell.svelte';
  import { exampleQuery, isOpenQuery, lessonRows, searchLessons } from './lesson-search.js';
  import { hubCard, pageTitle, textInput } from './ui.js';

  /**
   * The "Tìm bài" page: a field that filters every lesson of the site by title,
   * chapter, lesson number and grade. Lesson numbers repeat across grades, so
   * each result names its grade. An empty field shows a hint instead of the list.
   * The route binds `query` to bring it back when the learner returns from a result.
   * @type {{ index: import('./lesson-search.js').IndexGrade[], query?: string }}
   */
  let { index, query = $bindable('') } = $props();

  /** Most results shown at once; the status line says when there are more. */
  const LIMIT = 50;

  const copy = {
    title: 'Tìm bài',
    lead: 'Tìm bài học theo tên bài, tên chương hoặc số bài.',
    field: 'Tên bài hoặc số bài',
    /** @param {string | null} example */
    hint: (example) =>
      `Em gõ tên bài hoặc số bài kèm lớp${example ? `, ví dụ "${example}"` : ''}. Không cần gõ dấu.`,
    none: 'Không tìm thấy bài nào. Em thử gõ ít chữ hơn hoặc kiểm tra lại số bài và lớp.',
    /** @param {number} n */
    found: (n) =>
      n > LIMIT
        ? `Tìm thấy ${n} bài, đang hiện ${LIMIT} bài đầu. Em gõ thêm tên bài hoặc lớp để thu hẹp.`
        : `Tìm thấy ${n} bài`,
  };

  const site = t();
  const rows = $derived(lessonRows(index));
  const results = $derived(searchLessons(rows, query));
  const status = $derived.by(() => {
    if (isOpenQuery(query)) return copy.hint(exampleQuery(rows));
    return results.length ? copy.found(results.length) : copy.none;
  });
</script>

<svelte:head>
  <title>{copy.title} — {site.site.title}</title>
  <meta name="description" content={copy.lead} />
</svelte:head>

<SiteShell>
  <h1 class="mb-3 {pageTitle('chung')}">{copy.title}</h1>
  <p class="mb-6 text-lg leading-relaxed text-slate-600">{copy.lead}</p>

  <label for="lesson-search" class="mb-1 block font-semibold text-slate-800">{copy.field}</label>
  <input
    id="lesson-search"
    type="search"
    autocomplete="off"
    spellcheck="false"
    bind:value={query}
    class={textInput}
  />
  <p role="status" aria-live="polite" class="mb-4 mt-2 min-h-6 text-slate-600">{status}</p>

  {#if results.length}
    <ul class="grid gap-[var(--hub-gap)]">
      {#each results.slice(0, LIMIT) as r (r.path)}
        <li>
          <a
            href={resolve(/** @type {import('$app/types').Path} */ (r.path))}
            class="flex min-h-11 flex-col gap-1 {hubCard}"
          >
            <span class="font-bold leading-snug text-slate-900">{r.title}</span>
            <span class="text-sm text-slate-600"
              ><span class="font-semibold text-indigo-700">{site.grades[`lop-${r.grade}`]}</span> · {r.chapter}</span
            >
          </a>
        </li>
      {/each}
    </ul>
  {/if}
</SiteShell>
