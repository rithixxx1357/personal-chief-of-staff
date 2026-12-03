import { useCallback, useEffect, useRef, useState } from 'react';
import type { VoiceApi } from '../types';

const PREFERRED = [
  'Microsoft Ravi',
  'Microsoft Guy',
  'Google UK English Male',
  'Microsoft David',
  'Daniel',
];

const MALE_HINT = /(ravi|guy|david|daniel|george|james|mark|ryan|alex|male)/i;

export function chunkText(text: string, max = 180): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const sentences = clean.split(/(?<=[.!?])\s+/);
  const out: string[] = [];
  let cur = '';

  for (const s of sentences) {
    if (!s) continue;
    if ((cur + ' ' + s).trim().length <= max) {
      cur = cur ? `${cur} ${s}` : s;
      continue;
    }
    if (cur) out.push(cur);
    if (s.length <= max) {
      cur = s;
      continue;
    }
    let rest = s;
    while (rest.length > max) {
      let cut = rest.lastIndexOf(' ', max);
      if (cut < 60) cut = max;
      out.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    cur = rest;
  }
  if (cur) out.push(cur);
  return out;
}

export function useVoice(): VoiceApi {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [muted, setMutedState] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const voices = useRef<SpeechSynthesisVoice[]>([]);
  const runId = useRef(0);
  const resolveRef = useRef<(() => void) | null>(null);
  const keepAlive = useRef<number | null>(null);
  const watchdog = useRef<number | null>(null);
  const uttMap = useRef<Map<number, SpeechSynthesisUtterance>>(new Map());
  const mutedRef = useRef(false);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    if (!supported) return;
    const load = () => {
      try {
        voices.current = window.speechSynthesis.getVoices();
      } catch {
        /* noop */
      }
    };
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    const t = window.setTimeout(load, 1000);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', load);
      window.clearTimeout(t);
    };
  }, [supported]);

  const clearTimers = useCallback(() => {
    if (keepAlive.current) {
      window.clearInterval(keepAlive.current);
      keepAlive.current = null;
    }
    if (watchdog.current) {
      window.clearTimeout(watchdog.current);
      watchdog.current = null;
    }
  }, []);

  const cancel = useCallback(() => {
    runId.current += 1;
    clearTimers();
    if (supported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* noop */
      }
    }
    uttMap.current.clear();
    setSpeaking(false);
    const r = resolveRef.current;
    resolveRef.current = null;
    if (r) r();
  }, [clearTimers, supported]);

  const pickVoice = useCallback((): SpeechSynthesisVoice | null => {
    let list: SpeechSynthesisVoice[] = voices.current;
    if (!list.length && supported) {
      try {
        list = window.speechSynthesis.getVoices();
      } catch {
        list = [];
      }
    }
    if (!list.length) return null;

    for (const p of PREFERRED) {
      const v = list.find((x) => x.name.toLowerCase().includes(p.toLowerCase()));
      if (v) return v;
    }
    const en = list.filter((x) => /^en(-|_|$)/i.test(x.lang));
    const male = en.find((x) => MALE_HINT.test(x.name));
    if (male) return male;
    if (en.length) return en[0];
    return list[0] ?? null;
  }, [supported]);

  const speak = useCallback(
    (text: string, opts?: { rate?: number; pitch?: number }): Promise<void> => {
      cancel();
      if (!supported || mutedRef.current || !text.trim()) return Promise.resolve();

      const my = runId.current;
      const chunks = chunkText(text);
      if (!chunks.length) return Promise.resolve();

      const voice = pickVoice();
      const isPreferred = voice
        ? PREFERRED.some((p) => voice.name.toLowerCase().includes(p.toLowerCase()))
        : false;
      const pitch = opts?.pitch ?? (isPreferred ? 0.6 : 0.72);
      const rate = opts?.rate ?? 1.2;

      return new Promise<void>((resolve) => {
        resolveRef.current = resolve;
        let idx = 0;
        setSpeaking(true);

        const finish = () => {
          if (runId.current !== my) return;
          clearTimers();
          uttMap.current.clear();
          setSpeaking(false);
          resolveRef.current = null;
          resolve();
        };

        const step = () => {
          if (runId.current !== my) return;
          if (idx >= chunks.length) {
            finish();
            return;
          }

          const chunk = chunks[idx];
          const u = new SpeechSynthesisUtterance(chunk);
          if (voice) {
            u.voice = voice;
            u.lang = voice.lang;
          }
          u.pitch = pitch;
          u.rate = rate;
          u.volume = 1;

          let advanced = false;
          const advance = () => {
            if (advanced) return;
            advanced = true;
            clearTimers();
            if (runId.current !== my) return;
            idx += 1;
            step();
          };

          u.onend = advance;
          u.onerror = advance;
          uttMap.current.set(idx, u);

          // Chrome stops long utterances silently — nudge it every 10s.
          keepAlive.current = window.setInterval(() => {
            try {
              window.speechSynthesis.pause();
              window.speechSynthesis.resume();
            } catch {
              /* noop */
            }
          }, 10000);

          // If onend never fires, keep the flow moving.
          const est = Math.max(2500, Math.round(chunk.length * 90));
          watchdog.current = window.setTimeout(() => {
            try {
              window.speechSynthesis.cancel();
            } catch {
              /* noop */
            }
            advance();
          }, est);

          try {
            window.speechSynthesis.speak(u);
          } catch {
            advance();
          }
        };

        step();
      });
    },
    [cancel, clearTimers, pickVoice, supported]
  );

  const setMuted = useCallback(
    (m: boolean) => {
      mutedRef.current = m;
      setMutedState(m);
      if (m) cancel();
    },
    [cancel]
  );

  useEffect(() => {
    return () => {
      runId.current += 1;
      clearTimers();
      try {
        window.speechSynthesis?.cancel();
      } catch {
        /* noop */
      }
    };
  }, [clearTimers]);

  return { speak, cancel, speaking, muted, setMuted, supported };
}
