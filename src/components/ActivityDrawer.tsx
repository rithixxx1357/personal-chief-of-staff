import { m, useIsPresent } from 'framer-motion';
import { X } from 'lucide-react';
import type { ActivityEntry } from '../types';
import { EASE_POP } from '../lib/motion';

export default function ActivityDrawer({
  entries,
  onClose,
}: {
  entries: ActivityEntry[];
  onClose: () => void;
}) {
  const present = useIsPresent();
  return (
    <m.aside
      initial={{ x: 32, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 24, opacity: 0 }}
      transition={{ duration: 0.4, ease: EASE_POP }}
      style={{ pointerEvents: present ? 'auto' : 'none' }}
      className="fixed right-0 top-0 z-30 flex h-full w-full max-w-[380px] flex-col border-l border-[color:var(--line)] bg-white/45 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label="Activity"
    >
      <header className="flex items-start justify-between gap-4 border-b border-[color:var(--line)] px-5 py-4">
        <div>
          <div className="label">Live</div>
          <h2 className="mt-1 text-[20px] font-light tracking-[-0.02em] text-[color:var(--ink)]">Activity</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close activity"
          className="rounded p-1 text-[color:var(--ink2)] transition-colors hover:text-[color:var(--ink)]"
        >
          <X size={16} strokeWidth={1.5} />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-3 scroll-thin">
        <ol>
          {entries.map((e) => (
            <li
              key={e.id}
              className="flex gap-3 border-b border-[color:var(--line-soft)] py-2.5 last:border-0"
            >
              <span className="num shrink-0 pt-[2px] text-[10.5px] tabular-nums text-[color:var(--ink2)]">
                {e.time}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-1 w-1 shrink-0 rounded-full"
                    style={{ background: e.accent ?? 'var(--ink2)' }}
                  />
                  <span className="text-[11px] font-medium text-[color:var(--ink)]">{e.agent}</span>
                </div>
                <p className="mt-0.5 text-[11.5px] leading-snug text-[color:var(--ink2)]">{e.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <footer className="border-t border-[color:var(--line)] px-5 py-3">
        <p className="text-[10px] uppercase tracking-[0.12em] text-[color:var(--ink2)] opacity-70">
          Every agent action is written here
        </p>
      </footer>
    </m.aside>
  );
}
