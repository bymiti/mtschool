<!-- Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again. -->
<script>
  import { tick } from 'svelte';
  import RichText from './rich-text.svelte';
  import ReadAloud from './read-aloud.svelte';
  import { hints as copy } from './copy.vi.js';
  import { partOf } from './kid/kid-copy.vi.js';
  import { htmlSpeech } from './speech-text.js';
  import { button, focusRing } from './ui.js';

  /**
   * Hints revealed one rung at a time, then the full solution. `revealSolution`
   * opens the solution from outside, for example once the answer is right.
   * `speakAs` names the exercise and gives every opened hint and the solution a
   * read-aloud button.
   * @type {{ hints: string[], solution: string, revealSolution?: boolean, speakAs?: string }}
   */
  let { hints, solution, revealSolution = false, speakAs } = $props();

  let shown = $state(0);
  let solutionOpen = $state(false);
  const showSolution = $derived(solutionOpen || revealSolution);
  /** @type {HTMLElement | undefined} */
  let solutionBox = $state();

  /**
   * Opens the next hint, then the solution. One button does both, so it keeps
   * the keyboard focus; it goes away with the solution, which takes the focus.
   */
  async function next() {
    if (shown < hints.length) {
      shown += 1;
      return;
    }
    solutionOpen = true;
    await tick();
    solutionBox?.focus();
  }
</script>

{#snippet listen(/** @type {string} */ what, /** @type {string} */ html)}
  {#if speakAs}
    <div class="mt-2 flex flex-wrap justify-end gap-2">
      <ReadAloud compact what={partOf(what, speakAs)} getText={() => htmlSpeech(html)} />
    </div>
  {/if}
{/snippet}

<div class="space-y-2">
  {#if shown > 0}
    <ol class="space-y-2" aria-label={copy.title} aria-live="polite">
      {#each hints.slice(0, shown) as hint, i (i)}
        <li class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-amber-950">
          <span class="font-semibold">{copy.title} {i + 1}:</span>
          <RichText html={hint} />
          {@render listen(`${copy.title} ${i + 1}`, hint)}
        </li>
      {/each}
    </ol>
  {/if}

  {#if showSolution}
    <div
      bind:this={solutionBox}
      tabindex="-1"
      class="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sky-950 {focusRing}"
      aria-live="polite"
    >
      <span class="font-semibold">{copy.solutionTitle}:</span>
      <RichText html={solution} />
      {@render listen(copy.solutionTitle, solution)}
    </div>
  {:else}
    <button type="button" class={button.quiet} onclick={next}
      >{shown < hints.length ? copy.show(shown + 1, hints.length) : copy.solution}</button
    >
  {/if}
</div>
