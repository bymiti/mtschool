// Synced from bymiti/mtmath by scripts/sync-core.sh. Do not edit it here; change it in mtmath and sync again.
/**
 * Which voice the "Nghe" button speaks with. A browser that has voices but no
 * Vietnamese one still accepts Vietnamese text: it reads it with a foreign
 * voice, or stays silent without ever reporting the end. So the button asks
 * here first and does not speak in that case.
 */

/**
 * `vi`: speak with `voice`. `no-vi`: the device has voices, none Vietnamese.
 * `unknown`: no voice reported yet, as some mobile browsers list them late or
 * never; the browser is left to pick one from the language.
 * @template {{ lang: string }} V
 * @typedef {{ status: 'vi', voice: V } | { status: 'no-vi' | 'unknown', voice: null }} VoiceChoice
 */

/** `vi`, `vi-VN`, `vi_VN` and the three-letter `vie-VNM` some phones report. */
const VIETNAMESE = /^vie?(?:[-_]|$)/i;

/**
 * Picks the Vietnamese voice from the list a browser reports.
 * @template {{ lang: string }} V
 * @param {readonly V[]} voices
 * @returns {VoiceChoice<V>}
 */
export function pickVoice(voices) {
  const voice = voices.find((v) => VIETNAMESE.test(v.lang));
  if (voice) return { status: 'vi', voice };
  return { status: voices.length > 0 ? 'no-vi' : 'unknown', voice: null };
}
