<!-- Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again. -->
<script>
  import { sisterHref, subjectOf } from './sister-sites.js';
  import { focusRing } from './ui.js';

  /** @typedef {{ title: string, lessons: string, path: string }} SisterChapter */
  /** @typedef {Record<string, Array<{ site: string, chapters: SisterChapter[] }>>} SisterChapters */

  /**
   * The chapters of the grade's Khoa học tự nhiên book that sister sites hold,
   * each with its lesson range because chapter numerals differ between sites.
   * Renders nothing for a grade without an entry. The data is site-owned
   * (`#lib/curriculum/sister-chapters.json`) and written by
   * `scripts/build-sister-chapters.js`.
   * @type {{ grade: number; data: SisterChapters }}
   */
  let { grade, data } = $props();

  const sites = $derived(data[grade] ?? []);
</script>

{#if sites.length}
  <section aria-labelledby="sister-chapters">
    <h2 id="sister-chapters" class="mb-4 text-xl font-bold text-slate-800">
      Các chương khác của sách Khoa học tự nhiên {grade}
    </h2>
    <div class="grid gap-6 sm:grid-cols-2">
      {#each sites as s (s.site)}
        <div>
          <h3 class="font-bold text-slate-700">{subjectOf(s.site)}</h3>
          <ul>
            {#each s.chapters as c (c.path)}
              <li>
                <!-- eslint-disable svelte/no-navigation-without-resolve -- another site, outside this app's base -->
                <a
                  href={sisterHref(s.site, c.path)}
                  rel="external"
                  class="inline-flex min-h-11 flex-wrap items-center gap-x-2 rounded py-1 text-indigo-700 hover:text-indigo-900 {focusRing}"
                >
                  <span class="underline underline-offset-2">{c.title}</span>
                  <span class="text-sm text-slate-600">{c.lessons}</span>
                </a>
                <!-- eslint-enable svelte/no-navigation-without-resolve -->
              </li>
            {/each}
          </ul>
        </div>
      {/each}
    </div>
  </section>
{/if}
