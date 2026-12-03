import { useEffect, useRef, useState } from 'react';
import type { AgentConfig, VoiceApi } from '../types';
import { narrate } from '../lib/narrate';
import { useSession } from '../lib/session';
import { useLinger } from '../hooks/useLinger';
import { useTypewriter } from '../hooks/useTypewriter';
import { delay } from '../lib/format';
import VoiceSphere, { type SphereState } from './VoiceSphere';
import ReportPanel from './ReportPanel';
import { Check } from 'lucide-react';

const LINGER_MS =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('demo') === '1'
    ? 2500
    : 5000;

type Phase = 'thinking' | 'greeting' | 'report' | 'done';

const STATUS_TEXT: Record<SphereState, string> = {
  idle: 'Ready',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
};

export default function AgentWorkspace({
  agent,
  voice,
  onDone,
  onBack,
}: {
  agent: AgentConfig;
  voice: VoiceApi;
  onDone: (agent: AgentConfig) => void;
  onBack: () => void;
}) {
  const { begin, cancel } = useSession();
  const [phase, setPhase] = useState<Phase>('thinking');
  const [sphere, setSphere] = useState<SphereState>('thinking');
  const [lingerOn, setLingerOn] = useState(false);
  const [paused, setPaused] = useState(false);
  const [keepOpen, setKeepOpen] = useState(false);
  const keepRef = useRef(keepOpen);
  keepRef.current = keepOpen;

  const greetingText = useTypewriter(agent.greeting, 45, phase !== 'thinking');
  const summaryText = useTypewriter(agent.summary, 45, phase === 'report' || phase === 'done');

  useEffect(() => {
    const s = begin();
    setPhase('thinking');
    setSphere('thinking');

    (async () => {
      await delay(850);
      if (!s.alive()) return;
      setPhase('greeting');
      await narrate(voice, agent.greeting, setSphere, s.alive);
      if (!s.alive()) return;
      setPhase('report');
      await delay(280);
      if (!s.alive()) return;
      await narrate(voice, agent.summary, setSphere, s.alive);
      if (!s.alive()) return;
      if (!keepRef.current) setLingerOn(true);
    })();

    return () => {
      cancel();
      voice.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agent.id]);

  useEffect(() => {
    const onFocus = (e: FocusEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) setPaused(true);
    };
    const onBlur = () => setPaused(false);
    document.addEventListener('focusin', onFocus);
    document.addEventListener('focusout', onBlur);
    return () => {
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('focusout', onBlur);
    };
  }, []);

  const finish = async () => {
    setLingerOn(false);
    setPhase('done');
    const s = begin();
    await narrate(voice, agent.signoff, setSphere, s.alive);
    if (!s.alive()) return;
    onDone(agent);
  };

  useLinger(lingerOn && !keepOpen, paused, LINGER_MS, finish);

  return (
    <div className="grid h-full grid-cols-1 gap-6 px-6 pt-5 md:grid-cols-[236px_minmax(0,1fr)] md:gap-8 md:px-8 md:pt-6 xl:grid-cols-[300px_minmax(0,1fr)] xl:gap-12 xl:px-10">
      <aside className="flex min-w-0 flex-col items-start">
        <div className="flex w-full items-start gap-5 md:block">
          <VoiceSphere accent={agent.accent} state={sphere} size={150} className="shrink-0 md:mb-5" />
          <div className="min-w-0 lg:mt-0">
            <div className="label">Agent {String(agent.n).padStart(2, '0')}</div>
            <h1 className="mt-1 text-[30px] font-light leading-none tracking-[-0.03em] text-[color:var(--ink)]">
              {agent.name}
            </h1>
            <p className="mt-1.5 text-[12px] text-[color:var(--ink2)]">{agent.role}</p>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[color:var(--ink2)]">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{ background: sphere === 'idle' ? '#15803D' : agent.accent }}
              />
              {STATUS_TEXT[sphere]}
              {lingerOn && !keepOpen ? (
                <span className="ml-1 opacity-60">· signing off shortly</span>
              ) : null}
            </p>
          </div>
        </div>

        <div className="mt-6 w-full border-t border-[color:var(--line)] pt-4">
          <div className="label mb-2">Transcript</div>
          <div className="max-h-[168px] space-y-2.5 overflow-y-auto pr-2 scroll-thin">
            {phase !== 'thinking' ? (
              <p className="text-[12.5px] leading-relaxed text-[color:var(--ink)]">
                {greetingText}
                {greetingText.length < agent.greeting.length ? (
                  <span className="ml-0.5 inline-block h-3 w-[1.5px] animate-pulse bg-[color:var(--accent)] align-middle" />
                ) : null}
              </p>
            ) : (
              <p className="text-[12.5px] text-[color:var(--ink2)]">Reading your request…</p>
            )}
            {phase === 'report' || phase === 'done' ? (
              <p className="text-[12.5px] leading-relaxed text-[color:var(--ink2)]">
                {summaryText}
                {summaryText.length < agent.summary.length ? (
                  <span className="ml-0.5 inline-block h-3 w-[1.5px] animate-pulse bg-[color:var(--accent)] align-middle" />
                ) : null}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => {
              setKeepOpen((k) => {
                const v = !k;
                if (v) setLingerOn(false);
                return v;
              });
            }}
            aria-pressed={keepOpen}
            className={`inline-flex items-center gap-1.5 text-[11px] transition-colors ${
              keepOpen
                ? 'text-[color:var(--ink)]'
                : 'text-[color:var(--ink2)] hover:text-[color:var(--ink)]'
            }`}
          >
            <span
              className={`flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border ${
                keepOpen
                  ? 'border-[color:var(--accent)] bg-[color:var(--accent)] text-white'
                  : 'border-[color:var(--line)]'
              }`}
            >
              {keepOpen ? <Check size={10} strokeWidth={2.5} /> : null}
            </span>
            Keep open
          </button>

          <button
            type="button"
            onClick={onBack}
            className="text-[11px] text-[color:var(--ink2)] underline-offset-4 transition-colors hover:text-[color:var(--ink)] hover:underline"
          >
            Back to Exztra
          </button>
        </div>
      </aside>

      <div
        className="min-h-0 overflow-y-auto pb-28 pr-1 scroll-thin"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        <ReportPanel agent={agent} reveal={phase === 'report' || phase === 'done'} />
      </div>
    </div>
  );
}
