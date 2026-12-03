import { useEffect, useState } from 'react';
import { m } from 'framer-motion';
import { ArrowRight, LayoutGrid } from 'lucide-react';
import type { VoiceApi } from '../types';
import { MULTI } from '../data/scripts';
import { narrate } from '../lib/narrate';
import { useSession } from '../lib/session';
import { delay } from '../lib/format';
import { EASE_POP } from '../lib/motion';
import VoiceSphere, { type SphereState } from './VoiceSphere';
import KpiBlock from './KpiBlock';

type AgentState = 'queued' | 'working' | 'done';
type Phase = 'working' | 'report' | 'ask';

export default function MultiAgentFlow({
  voice,
  onBack,
  onApproval,
  onGrid,
  onDone,
}: {
  voice: VoiceApi;
  onBack: () => void;
  onApproval: () => void;
  onGrid: () => void;
  onDone: () => void;
}) {
  const { begin, cancel } = useSession();
  const [sphere, setSphere] = useState<SphereState>('thinking');
  const [states, setStates] = useState<AgentState[]>(MULTI.agents.map(() => 'queued'));
  const [phase, setPhase] = useState<Phase>('working');

  useEffect(() => {
    const s = begin();
    let cancelled = false;

    (async () => {
      await delay(700);
      for (let i = 0; i < MULTI.agents.length; i++) {
        if (!s.alive() || cancelled) return;
        setStates((prev) => prev.map((v, k) => (k === i ? 'working' : v)));
        await delay(620);
        if (!s.alive() || cancelled) return;
        setStates((prev) => prev.map((v, k) => (k === i ? 'done' : v)));
        await delay(160);
      }
      if (!s.alive() || cancelled) return;
      setPhase('report');
      await delay(200);
      if (!s.alive() || cancelled) return;
      await narrate(voice, MULTI.spoken, setSphere, s.alive);
      if (!s.alive() || cancelled) return;
      setPhase('ask');
      onDone();
    })();

    return () => {
      cancelled = true;
      cancel();
      voice.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const doneCount = states.filter((s) => s === 'done').length;
  const status =
    phase === 'working'
      ? `Coordinating ${MULTI.agents.length} agents · ${doneCount} done`
      : phase === 'ask'
        ? 'Awaiting your decision'
        : 'Synthesising';

  return (
    <div className="h-full overflow-y-auto px-6 pb-28 pt-3 scroll-thin lg:px-10">
      <div className="mx-auto w-full max-w-[1040px]">
        <div className="flex items-start gap-5">
          <VoiceSphere accent="#E11D48" state={sphere} size={112} className="shrink-0" />
          <div className="min-w-0 pt-1">
            <div className="label">Multi-agent analysis</div>
            <h1 className="mt-1 text-[26px] font-light leading-tight tracking-[-0.02em] text-[color:var(--ink)]">
              {MULTI.title}
            </h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[color:var(--ink2)]">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{ background: phase === 'ask' ? '#15803D' : '#E11D48' }}
              />
              Exztra · {status}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-y border-[color:var(--line)] py-4 sm:grid-cols-4">
          {MULTI.agents.map((a, i) => {
            const st = states[i];
            return (
              <div key={a.id} className="flex items-center gap-3">
                <VoiceSphere
                  accent={a.accent}
                  state={st === 'working' ? 'thinking' : st === 'done' ? 'idle' : 'idle'}
                  size={46}
                  bars={30}
                  className="shrink-0"
                />
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-medium text-[color:var(--ink)]">{a.name}</div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.12em] text-[color:var(--ink2)]">
                    <span
                      className="inline-block h-1 w-1 rounded-full"
                      style={{
                        background:
                          st === 'done' ? '#15803D' : st === 'working' ? a.accent : 'rgba(0,0,0,0.25)',
                      }}
                    />
                    {st === 'done' ? 'Done' : st === 'working' ? 'Working' : 'Queued'}
                  </div>
                  <div className="mt-0.5 truncate text-[10px] text-[color:var(--ink2)] opacity-80">
                    {a.task}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {phase === 'working' ? (
          <div className="mt-8 flex items-center gap-2 text-[12px] text-[color:var(--ink2)]">
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[color:var(--accent)]" />
            Finance, Operations, Procurement and Analytics are working the same question.
          </div>
        ) : (
          <m.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_POP }}
            className="mt-6"
          >
            <div className="grid grid-cols-2 gap-x-6 gap-y-5 border-b border-[color:var(--line)] pb-4 lg:grid-cols-4">
              {MULTI.kpis.map((k, i) => (
                <KpiBlock key={k.label} kpi={k} delay={150 + i * 110} />
              ))}
            </div>

            <div className="mt-5 grid gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_300px]">
              <div>
                <h3 className="label">Findings</h3>
                <ol className="mt-2 space-y-3">
                  {MULTI.findings.map((f, i) => (
                    <m.li
                      key={f.agent}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: EASE_POP, delay: 0.25 + i * 0.22 }}
                      className="border-b border-[color:var(--line-soft)] pb-3 last:border-0"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: f.accent }} />
                        <span className="text-[10px] uppercase tracking-[0.12em] text-[color:var(--ink2)]">
                          {f.agent}
                        </span>
                        <span className="num ml-auto text-[9.5px] text-[color:var(--ink2)] opacity-70">
                          {f.sources.join(' · ')}
                        </span>
                      </div>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-[color:var(--ink2)]">{f.text}</p>
                    </m.li>
                  ))}
                </ol>
              </div>

              <aside className="lg:border-l lg:border-[color:var(--line)] lg:pl-6">
                <h3 className="label">Synthesis</h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-[color:var(--ink)]">{MULTI.note}</p>
                <div className="mt-4">
                  <div className="label">Sources</div>
                  <div className="mt-1 flex flex-wrap gap-x-2 gap-y-1">
                    {MULTI.sources.map((s) => (
                      <span key={s} className="num text-[10.5px] text-[color:var(--ink2)]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </aside>
            </div>

            {phase === 'ask' ? (
              <m.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE_POP }}
                className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[color:var(--line)] pt-4"
              >
                <p className="text-[14px] font-light text-[color:var(--ink)]">
                  Shall I act on any of these?
                </p>
                <button
                  type="button"
                  onClick={onApproval}
                  className="btn bg-[color:var(--accent)] text-white hover:bg-[color:var(--deep)]"
                >
                  Chase the ₹1.46 Cr
                  <ArrowRight size={13} strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={onGrid}
                  className="btn text-[color:var(--ink2)] hover:text-[color:var(--ink)]"
                >
                  <LayoutGrid size={13} strokeWidth={1.5} />
                  Show all agents
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="text-[11px] text-[color:var(--ink2)] underline-offset-4 hover:text-[color:var(--ink)] hover:underline"
                >
                  Back to Exztra
                </button>
              </m.div>
            ) : null}
          </m.div>
        )}
      </div>
    </div>
  );
}
