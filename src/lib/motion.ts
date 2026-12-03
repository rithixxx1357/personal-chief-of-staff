import type { Transition, Variants } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as [number, number, number, number];
const EASE_OUT = [0.4, 0, 1, 1] as [number, number, number, number];

export const popIn: Transition = { duration: 0.45, ease: EASE };
export const popOut: Transition = { duration: 0.35, ease: EASE_OUT };

export const popVariants: Variants = {
  initial: { opacity: 0, scale: 0.94, y: 12 },
  animate: { opacity: 1, scale: 1, y: 0, transition: popIn },
  exit: { opacity: 0, scale: 0.98, y: 6, transition: popOut },
};

export const softVariants: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
  exit: { opacity: 0, y: 6, transition: { duration: 0.28, ease: EASE_OUT } },
};

export const EASE_POP = EASE;
