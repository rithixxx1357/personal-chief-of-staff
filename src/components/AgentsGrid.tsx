import { useEffect, useMemo, useState } from 'react';
import { m, useIsPresent } from 'framer-motion';
import { X } from 'lucide-react';
import type { AgentId, AgentStatus } from '../types';
import { AGENTS } from '../data/agents';
import { EASE_POP } from '../lib/motion';

const TONE: Record<AgentStatus, string> = {
  Active: '#15803D',
  Working: '#E11D48',
  Idle: 'rgba(0,0,0,0.28)',
  'Awaiting approval': '#B45309',
};

export default function AgentsGrid({
  onClose,
  onPick,
}: {
  onClose: () => void;
  onPick: (id: AgentId) => void;
}) {
  const [statuses, setStatuses] = useState<AgentStatus[]>(() => AGENTS.map((a) => a.status));
  const present = useIsPresent();

  useEffect(() => {
    const id = window.setInterval(() => {
      setStatuses((prev) => {
        const next = [...prev];
        const busy = next.map((s, i) => ({ s, i })).filter((x) => x.s === 'Active' || x.s === 'Working');
        const idle = next.map((s, i) => ({ s, i })).filter((x) => x.s === 'Idle');
        if (!busy.length || !idle.length) return prev;
        const a = busy[Math.floor(Math.random() * busy.length)].i;
        const b = idle[Math.floor(Math.random() * idle.length)].i;
        next[a] = 'Idle';
        next[b] = Math.random() > 0.5 ? 'Active' : 'Working';
        return next;
      });
    }, 3600);
    return () => window.clearInterval(id);
  }, []);

  const activeCount = useMemo(
    () => statuses.filter((s) => s === 'Active' || s === 'Working').length,
    [statuses]
  );

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE_POP }}
      style={{ pointerEvents: present ? 'auto' : 'none' }}
      className="fixed inset-0 z-40 overflow-y-auto bg-[rgba(255,255,255,0.86)] backdrop-blur-2xl scroll-thin"
      role="dialog"
      aria-modal="true"
      aria-label="All agents"
    >
      <div className="mx-auto w-full max-w-[1240px] px-6 py-6 lg:px-10">
        <header className="flex items-start justify-between gap-6">
          <div>
            <div className="label">Exztra · agent roster</div>
            <h2 className="mt-1 max-w-[640px] text-[22px] font-light leading-tight tracking-[-0.02em] text-[color:var(--ink)] xl:text-[26px]">
              Exztra coordinating {AGENTS.length} agents,{' '}
              <span className="num">{activeCount}</span> active
            </h2>
            <p className="mt-1 text-[11.5px] text-[color:var(--ink2)]">
              Live status across Meridian. Select any agent to open its workspace.
            </p>
          </div>
          <div className="flex items-center gap-5">
            <span className="hidden items-center gap-3 text-[9.5px] uppercase tracking-[0.12em] text-[color:var(--ink2)] xl:flex">
              {(Object.keys(TONE) as AgentStatus[]).map((s) => (
                <span key={s} className="flex items-center gap-1.5">
                  <span className="h-1 w-1 rounded-full" style={{ background: TONE[s] }} />
                  {s}
                </span>
              ))}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="btn border border-[color:var(--line)] text-[color:var(--ink2)] hover:text-[color:var(--ink)]"
              aria-label="Close agent roster"
            >
              <X size={14} strokeWidth={1.5} />
              Close
            </button>
          </div>
        </header>

        <div className="mt-5 grid grid-cols-3 border-b border-r border-[color:var(--line)] lg:grid-cols-6">
          {AGENTS.map((a, i) => {
            const st = statuses[i];
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => onPick(a.id)}
                className="group flex min-h-[148px] flex-col items-start border-l border-t border-[color:var(--line)] p-3.5 text-left transition-colors hover:bg-white/55"
              >
                <div className="flex w-full items-center gap-2">
                  <span className="num text-[9.5px] tabular-nums text-[color:var(--ink2)] opacity-60">
                    {String(a.n).padStart(2, '0')}
                  </span>
                  <span
                    className="h-3 w-[2px] rounded-full transition-transform group-hover:scale-y-125"
                    style={{ background: a.accent }}
                  />
                  <span className="ml-auto flex items-center gap-1.5 text-[8.5px] uppercase tracking-[0.1em] text-[color:var(--ink2)]">
                    <span className="h-1 w-1 rounded-full" style={{ background: TONE[st] }} />
                    {st}
                  </span>
                </div>

                <div className="mt-2 text-[13px] font-medium leading-tight text-[color:var(--ink)]">
                  {a.name}
                </div>
                <div className="mt-0.5 text-[10px] leading-tight text-[color:var(--ink2)]">{a.role}</div>

                <div className="mt-auto w-full pt-2">
                  <div className="line-clamp-2 text-[10.5px] leading-snug text-[color:var(--ink2)]">
                    {a.task}
                  </div>
                  <div className="mt-1 text-[8.5px] uppercase tracking-[0.1em] text-[color:var(--ink2)] opacity-60">
                    last activity {(i % 9) + 1}m ago
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-[10.5px] text-[color:var(--ink2)] opacity-70">
          Statuses refresh every few seconds. Press Esc to close.
        </p>
      </div>
    </m.div>
  );
}
