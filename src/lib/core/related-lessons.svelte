<script>
  import { resolve } from '$app/paths';
  import { hub as copy } from './copy.vi.js';
  import { card, focusRing } from './ui.js';

  /**
   * "Học sâu hơn": the algorithm lessons that go deeper into a textbook lesson.
   * Renders nothing when there are none. `kid` gives grades 1-5 their larger
   * heading and 48 px targets.
   * @type {{ lessons: Array<{ title: string, path: string }>, kid?: boolean }}
   */
  let { lessons, kid = false } = $props();
</script>

{#if lessons.length}
  <section class="{card} p-4 sm:p-5" aria-labelledby="related">
    <h2 id="related" class="mb-1 font-bold text-slate-900 {kid ? 'text-2xl' : 'text-lg'}">
      {copy.related}
    </h2>
    <ul>
      {#each lessons as lesson (lesson.path)}
        <li>
          <a
            href={resolve(/** @type {'/'} */ (lesson.path))}
            class="inline-flex {kid
              ? 'min-h-12'
              : 'min-h-11'} items-center rounded text-indigo-700 underline underline-offset-2 hover:text-indigo-900 {focusRing}"
            >{lesson.title}</a
          >
        </li>
      {/each}
    </ul>
  </section>
{/if}
