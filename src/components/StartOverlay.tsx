import { m } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import VoiceSphere from './VoiceSphere';
import { EASE_POP } from '../lib/motion';

export default function StartOverlay({
  onStart,
  closing = false,
}: {
  onStart: () => void;
  closing?: boolean;
}) {
  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: closing ? 0 : 1 }}
      transition={{ duration: closing ? 0.42 : 0.5, ease: EASE_POP }}
      style={{ pointerEvents: closing ? 'none' : 'auto' }}
      className="fixed inset-0 z-50 flex flex-col bg-[linear-gradient(180deg,#FFFFFF_0%,#FBEFF1_55%,#F3ECF8_100%)]"
    >
      <div className="flex flex-1 flex-col items-center justify-center px-6">
        <m.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_POP }}
          className="flex flex-col items-center"
        >
          <VoiceSphere accent="#E11D48" state="idle" size={132} />

          <div className="label mt-8">ApexForge 2K26 · SIMATS Engineering, Chennai</div>
          <h1 className="mt-2 text-center text-[54px] font-light leading-[1.02] tracking-[-0.04em] text-[color:var(--ink)] sm:text-[64px]">
            Exztra
          </h1>
          <p className="mt-3 max-w-[460px] text-center text-[15px] leading-relaxed text-[color:var(--ink2)]">
            Your enterprise, one command away. A voice-first operating system for Meridian Precision
            Engineering.
          </p>

          <button
            type="button"
            onClick={onStart}
            className="group mt-9 inline-flex items-center gap-3 rounded-full bg-[color:var(--ink)] py-3 pl-6 pr-5 text-[13px] font-medium text-white transition-colors hover:bg-[color:var(--accent)]"
          >
            Start
            <ArrowRight
              size={16}
              strokeWidth={1.5}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </button>

          <p className="mt-4 text-[10.5px] text-[color:var(--ink2)] opacity-80">
            Voice needs one tap to start. Everything also works by typing.
          </p>
        </m.div>
      </div>

      <div className="flex items-center justify-between border-t border-[color:var(--line)] px-6 py-3">
        <span className="text-[9.5px] uppercase tracking-[0.14em] text-[color:var(--ink2)]">
          Meridian Precision Engineering · Ambattur, Chennai
        </span>
        <span className="text-[9.5px] uppercase tracking-[0.14em] text-[color:var(--ink2)]">
          18 agents · 11 active
        </span>
      </div>
    </m.div>
  );
}
