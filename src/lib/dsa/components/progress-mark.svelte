<script>
  import { onMount } from 'svelte';
  import { t } from '#lib/dsa/i18n/index.js';
  import { loadSolved } from './progress.js';

  /**
   * How much of a lesson's practice block the viewer has solved: "2/5", then "Xong". It renders
   * nothing until something is solved, so a lesson without questions never shows one. `id` is
   * read once, so a list that swaps lessons in place must key its items.
   * @type {{ id: string, total: number }}
   */
  let { id, total } = $props();

  const c = t().practice;
  let solved = $state(0);
  const done = $derived(solved >= total);

  // Read after hydration so the prerendered HTML never depends on one viewer's storage.
  onMount(() => {
    solved = loadSolved(id, total).length;
  });
</script>

{#if solved > 0}
  <span
    data-testid="progress-mark"
    class={[
      'inline-block rounded-full px-2 text-xs font-semibold tracking-normal whitespace-nowrap normal-case tabular-nums',
      done ? 'bg-emerald-100 text-emerald-900' : 'bg-teal-50 text-teal-800 ring-1 ring-teal-200',
    ]}
    ><span aria-hidden="true">{done ? `✓ ${c.allSolved}` : `${solved}/${total}`}</span><span
      class="sr-only">{c.progress(solved, total)}</span
    ></span
  >
{/if}
