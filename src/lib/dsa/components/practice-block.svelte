<script>
  import { onMount } from 'svelte';
  import { t } from '#lib/dsa/i18n/index.js';
  import PracticeQuestion from './practice-question.svelte';
  import { loadSolved, saveSolved } from './progress.js';

  /**
   * A quiz of answer-checked questions (number, choice, multi, text, order). Solved questions
   * get a per-viewer tick kept in localStorage under `id`; the block works the same when
   * storage is blocked, it just forgets on reload.
   * @type {{
   *   exercises: import('./answer-check.js').Exercise[],
   *   id: string,
   *   title?: string,
   * }}
   */
  let { exercises, id, title } = $props();

  const c = t().practice;
  const headingId = $props.id();

  /** @type {number[]} */
  let solved = $state([]);
  // Bumped by reset so every question remounts with empty inputs.
  let round = $state(0);

  // Read after hydration so the prerendered HTML never depends on one viewer's storage.
  onMount(() => {
    solved = loadSolved(id, exercises.length);
  });

  /** @param {number[]} next */
  function save(next) {
    solved = next;
    saveSolved(id, next);
  }

  /** @param {number} i */
  function markSolved(i) {
    if (!solved.includes(i)) save([...solved, i].sort((a, b) => a - b));
  }

  function reset() {
    save([]);
    round++;
  }
</script>

<section aria-labelledby={headingId}>
  <div class="mb-3 flex flex-wrap items-baseline gap-3">
    <h2 id={headingId} class="text-lg font-bold text-slate-900">{title ?? c.title}</h2>
    <span class="text-sm text-slate-600 tabular-nums"
      >{c.progress(solved.length, exercises.length)}</span
    >
    <button
      type="button"
      class="btn-outline ml-auto"
      aria-disabled={solved.length === 0}
      onclick={() => solved.length > 0 && reset()}>{c.resetProgress}</button
    >
  </div>
  {#key round}
    <ol class="flex flex-col gap-4">
      {#each exercises as exercise, i (i)}
        <PracticeQuestion
          {exercise}
          index={i}
          total={exercises.length}
          solved={solved.includes(i)}
          onsolve={() => markSolved(i)}
        />
      {/each}
    </ol>
  {/key}
</section>
