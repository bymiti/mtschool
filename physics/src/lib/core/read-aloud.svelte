<!-- Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again. -->
<script>
  import { onMount } from 'svelte';
  import { readAloud as copy } from './copy.vi.js';
  import { noVoice } from './kid/kid-copy.vi.js';
  import { pickVoice } from './speech-voice.js';
  import { button } from './ui.js';

  /**
   * "Nghe" button that reads text with the browser's Vietnamese voice. Until
   * mounted it is invisible but keeps its place, so a page opened at `#practice`
   * does not move under the reader; it is removed when the browser has no
   * `speechSynthesis`. On a device with voices but no Vietnamese one it does
   * not speak: a tap shows a line telling the parent what is missing.
   * `compact` is a smaller button for use beside a heading or inside a note.
   * The button and that line are laid out by the parent, a wrapping flex row:
   * the line takes a full row below whatever else the row holds.
   * @type {{ getText: () => string, what: string, compact?: boolean }}
   */
  let { getText, what, compact = false } = $props();

  let supported = $state(true);
  let ready = $state(false);
  let speaking = $state(false);
  let voiceMissing = $state(false);

  onMount(() => {
    supported = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
    if (!supported) return;
    ready = true;
    const synth = window.speechSynthesis;
    // The first call makes the browser load its voices, so a tap finds them.
    const load = () => {
      if (pickVoice(synth.getVoices()).status !== 'no-vi') voiceMissing = false;
    };
    load();
    // Older Safari has the voices but not the event.
    synth.addEventListener?.('voiceschanged', load);
    return () => {
      synth.removeEventListener?.('voiceschanged', load);
      if (speaking) synth.cancel();
    };
  });

  function toggle() {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      speaking = false;
      return;
    }
    const { status, voice } = pickVoice(synth.getVoices());
    voiceMissing = status === 'no-vi';
    if (voiceMissing) return;
    const text = getText();
    if (!text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'vi-VN';
    utterance.rate = 0.9;
    if (voice) utterance.voice = voice;
    utterance.onend = () => (speaking = false);
    utterance.onerror = () => (speaking = false);
    synth.cancel();
    synth.speak(utterance);
    speaking = true;
  }
</script>

{#if supported}
  <div data-no-speech class="contents">
    <button
      type="button"
      class="{button.quiet} min-h-12 text-base {compact ? 'px-3!' : ''} {ready ? '' : 'invisible'}"
      disabled={!ready}
      aria-pressed={speaking}
      aria-label={copy.label(what)}
      onclick={toggle}
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" />
        {#if speaking}
          <path d="M16 9v6M20 9v6" />
        {:else}
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
        {/if}
      </svg>
      {speaking ? copy.stop : copy.listen}
    </button>
    <p
      role="status"
      class={voiceMissing ? 'order-last basis-full text-base text-slate-700' : 'sr-only'}
    >
      {voiceMissing ? noVoice : ''}
    </p>
  </div>
{/if}
