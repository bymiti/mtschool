<script>
  import { resolve } from '$app/paths';
  import { t } from '#lib/i18n/index.js';
  import { gradeSlug } from '#lib/curriculum/index.js';
  import StatusBadge from './status-badge.svelte';
  import { bandOf } from './band.js';
  import { chapterStatus, showsAuthoringStatus } from './chapter-status.js';
  import { hubCard, hubCardShape } from './ui.js';

  /**
   * Grade cards under their school level, each level in its own age band. With
   * `live` and `total` lesson counts, a grade that is not fully written carries
   * a badge.
   * @type {{ grades: Array<{ grade: number, path: string, note: string, live?: number, total?: number }> }}
   */
  let { grades } = $props();

  const copy = t();
  const levels = $derived(
    copy.levels
      .map((level) => ({
        ...level,
        band: bandOf(level.from),
        cards: grades.filter((g) => g.grade >= level.from && g.grade <= level.to),
      }))
      .filter((level) => level.cards.length > 0),
  );

  const cardLayout = 'flex h-full min-h-12 flex-col gap-1';

  /** Tiểu học grade cards cycle these pastels, each with a border one step darker. */
  const pastels = [
    'border-2 border-rose-300 bg-rose-100',
    'border-2 border-amber-300 bg-amber-100',
    'border-2 border-lime-300 bg-lime-100',
    'border-2 border-sky-300 bg-sky-100',
    'border-2 border-violet-300 bg-violet-100',
  ];
</script>

<div class="space-y-8">
  {#each levels as level (level.title)}
    {@const kid = level.band === 'tieu-hoc'}
    <section aria-labelledby="level-{level.from}" data-band={level.band}>
      <div class="mb-3 flex items-center gap-3">
        {#if kid}
          <div class="decor-spot size-[120px] shrink-0" aria-hidden="true"></div>
        {/if}
        <h3 id="level-{level.from}" class="font-bold text-slate-700 {kid ? 'text-2xl' : 'text-lg'}">
          {level.title}
        </h3>
      </div>
      <ul class="grid grid-cols-2 gap-[var(--hub-gap)] sm:grid-cols-3 lg:grid-cols-5">
        {#each level.cards as g, i (g.grade)}
          {@const live = g.live ?? 0}
          {@const total = g.total ?? 0}
          <li>
            <a
              href={resolve(/** @type {'/'} */ (g.path))}
              class="{cardLayout} {kid
                ? `${hubCardShape} ${pastels[i % pastels.length]}`
                : hubCard}"
            >
              <span class="text-xl font-bold {kid ? 'text-slate-900' : 'text-indigo-700'}"
                >{copy.grades[gradeSlug(g.grade)]}</span
              >
              <span class="text-sm {kid ? 'text-slate-700' : 'text-slate-500'}">{g.note}</span>
              {#if total > 0 && showsAuthoringStatus(live, total)}
                <StatusBadge status={chapterStatus(live, total)} {live} {total} />
              {/if}
            </a>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
</div>
