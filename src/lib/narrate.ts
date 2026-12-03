import type { VoiceApi } from '../types';
import type { SphereState } from '../components/VoiceSphere';
import { delay } from './format';

/** Roughly matches speech at rate 1.2 when audio is unavailable or muted. */
export const SPEECH_MS_PER_CHAR = 52;

export function speechMs(text: string): number {
  return Math.min(20000, Math.max(1200, Math.round(text.length * SPEECH_MS_PER_CHAR)));
}

/**
 * Speaks a line and resolves when it is done — or when the line would have
 * been done, if the voice is muted or unsupported. Never throws.
 */
export async function narrate(
  voice: VoiceApi,
  text: string,
  setState: (s: SphereState) => void,
  alive: () => boolean = () => true
): Promise<void> {
  if (!alive()) return;
  setState('speaking');
  const p = voice.speak(text);
  if (voice.muted || !voice.supported) {
    await delay(speechMs(text));
  } else {
    await p;
  }
  if (!alive()) return;
  setState('idle');
}
