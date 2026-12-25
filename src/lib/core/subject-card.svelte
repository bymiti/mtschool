<script>
  import { resolve } from '$app/paths';
  import StatusBadge from './status-badge.svelte';
  import { chapterStatus, showsAuthoringStatus } from './chapter-status.js';
  import { subjectName } from './subjects.js';
  import { hubCard } from './ui.js';

  /**
   * A link to a subject, or to one grade of it, with the subject's own
   * illustration. `data-band` sits next to `data-subject` on the illustration
   * because the art is resolved on the element that carries the band. With
   * `live` and `total` lesson counts, a badge says what is not written yet.
   * @type {{ subject: string, path: string, note: string, live?: number, total?: number }}
   */
  let { subject, path, note, live = 0, total = 0 } = $props();
</script>

<a href={resolve(/** @type {'/'} */ (path))} class="flex items-center gap-3 {hubCard}">
  <span
    data-band="chung"
    data-subject={subject}
    class="decor-spot block size-14 shrink-0"
    aria-hidden="true"
  ></span>
  <span class="flex flex-col gap-1">
    <span class="text-lg font-bold text-indigo-700">{subjectName(subject)}</span>
    <span class="text-sm text-slate-500">{note}</span>
    {#if total > 0 && showsAuthoringStatus(live, total)}
      <StatusBadge status={chapterStatus(live, total)} {live} {total} />
    {/if}
  </span>
</a>
