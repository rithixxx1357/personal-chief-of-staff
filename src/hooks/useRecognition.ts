import { useCallback, useEffect, useRef, useState } from 'react';

export type RecState = 'idle' | 'starting' | 'listening' | 'processing' | 'error';

export function useRecognition(onFinal: (text: string) => void) {
  const [state, setState] = useState<RecState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [interim, setInterim] = useState('');
  const recRef = useRef<any>(null);
  const silenceRef = useRef<number | null>(null);
  const finalRef = useRef('');
  const onFinalRef = useRef(onFinal);
  const stateRef = useRef<RecState>('idle');

  useEffect(() => {
    onFinalRef.current = onFinal;
  }, [onFinal]);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const SR =
    typeof window !== 'undefined'
      ? (window.SpeechRecognition || window.webkitSpeechRecognition)
      : null;
  const supported = !!SR;

  const clearSilence = useCallback(() => {
    if (silenceRef.current) {
      window.clearTimeout(silenceRef.current);
      silenceRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    clearSilence();
    try {
      recRef.current?.stop?.();
    } catch {
      /* noop */
    }
    setState('idle');
    setInterim('');
  }, [clearSilence]);

  const start = useCallback(() => {
    if (!supported) {
      setState('error');
      setError('Voice input is not supported in this browser. Typing and Quick actions still work.');
      return;
    }
    if (stateRef.current === 'listening' || stateRef.current === 'starting') {
      stop();
      return;
    }

    setError(null);
    setState('starting');
    finalRef.current = '';

    try {
      if (!recRef.current) {
        const rec = new SR();
        rec.lang = 'en-IN';
        rec.continuous = true;
        rec.interimResults = true;
        rec.maxAlternatives = 1;

        rec.onstart = () => setState('listening');

        rec.onresult = (e: any) => {
          let fin = '';
          let inter = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const r = e.results[i];
            if (r.isFinal) fin += r[0].transcript;
            else inter += r[0].transcript;
          }
          if (fin) finalRef.current = `${finalRef.current} ${fin}`.trim();
          setInterim(inter);
          clearSilence();
          silenceRef.current = window.setTimeout(() => {
            try {
              rec.stop();
            } catch {
              /* noop */
            }
          }, 1000);
        };

        rec.onerror = (e: any) => {
          clearSilence();
          const code = e?.error ?? 'unknown';
          if (code === 'not-allowed' || code === 'service-not-allowed') {
            setError('Microphone permission denied. Typing and Quick actions still work.');
          } else if (code === 'no-speech') {
            setError('No speech detected. Try again, or type.');
          } else if (code !== 'aborted') {
            setError('Voice input error. Typing still works.');
          }
          setState('idle');
          setInterim('');
        };

        rec.onend = () => {
          clearSilence();
          setState('idle');
          setInterim('');
          const text = finalRef.current.trim();
          finalRef.current = '';
          if (text) onFinalRef.current(text);
        };

        recRef.current = rec;
      }

      recRef.current.start();

      // If nothing is said at all, stop after 8s.
      clearSilence();
      silenceRef.current = window.setTimeout(() => {
        try {
          recRef.current?.stop?.();
        } catch {
          /* noop */
        }
      }, 8000);
    } catch (err: any) {
      if (err?.name === 'InvalidStateError') {
        setState('listening');
        return;
      }
      setState('error');
      setError('Could not start voice input. Typing still works.');
    }
  }, [SR, clearSilence, stop, supported]);

  useEffect(() => {
    return () => {
      clearSilence();
      try {
        recRef.current?.abort?.();
      } catch {
        /* noop */
      }
    };
  }, [clearSilence]);

  return { state, error, interim, start, stop, supported, setError };
}
