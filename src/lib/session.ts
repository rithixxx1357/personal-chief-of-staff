import { useCallback, useEffect, useRef } from 'react';

export type Session = { alive: () => boolean };

/**
 * Guards async narration chains. Any navigation bumps the token, so a stale
 * sequence can never keep talking after the user has moved on.
 */
export function useSession() {
  const token = useRef(0);

  useEffect(() => {
    return () => {
      token.current += 1;
    };
  }, []);

  const begin = useCallback((): Session => {
    const my = ++token.current;
    return { alive: () => token.current === my };
  }, []);

  const cancel = useCallback(() => {
    token.current += 1;
  }, []);

  return { begin, cancel };
}
