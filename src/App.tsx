import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, LazyMotion, domAnimation, m, useIsPresent } from 'framer-motion';
import type { ActivityEntry, AgentConfig, AgentId } from './types';
import { AGENT_BY_ID } from './data/agents';
import { CLOSING, FALLBACK, GREETING, SEED_ACTIVITY } from './data/scripts';
import { resolveIntent } from './lib/match';
import { EASE_POP } from './lib/motion';
import { delay, nowTime } from './lib/format';
import { speechMs } from './lib/narrate';
import { useVoice } from './hooks/useVoice';
import { useRecognition } from './hooks/useRecognition';
import type { SphereState } from './components/VoiceSphere';
import Sidebar from './components/Sidebar';
import StartOverlay from './components/StartOverlay';
import Orchestrator from './components/Orchestrator';
import AgentWorkspace from './components/AgentWorkspace';
import MultiAgentFlow from './components/MultiAgentFlow';
import ApprovalFlow from './components/ApprovalFlow';
import AgentsGrid from './components/AgentsGrid';
import ActivityDrawer from './components/ActivityDrawer';
import MiniComposer from './components/MiniComposer';

type View =
  | { kind: 'home' }
  | { kind: 'agent'; id: AgentId }
  | { kind: 'multi' }
  | { kind: 'approval' };

const viewMotion = {
  initial: { opacity: 0, scale: 0.985, y: 10 },
  animate: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.45, ease: EASE_POP } },
  exit: { opacity: 0, scale: 0.99, y: 4, transition: { duration: 0.32, ease: 'easeIn' as const } },
};

/**
 * A view layer that stops intercepting clicks the moment it starts leaving.
 * If the browser throttles animation frames, an exiting layer can linger at
 * opacity 0 — this keeps it harmless.
 */
function Layer({ children }: { children: ReactNode }) {
  const present = useIsPresent();
  return (
    <m.div
      className="absolute inset-0"
      style={{ pointerEvents: present ? 'auto' : 'none' }}
      {...viewMotion}
    >
      {children}
    </m.div>
  );
}

function seedActivity(): ActivityEntry[] {
  const base = 10 * 60 + 42;
  return SEED_ACTIVITY.map((e, i) => {
    const m = base - i * 7;
    return {
      id: `seed-${i}`,
      time: `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`,
      agent: e.agent,
      text: e.text,
      accent: e.accent,
    };
  });
}

export default function App() {
  const voice = useVoice();
  const { speak, cancel, muted, setMuted, supported } = voice;

  const [started, setStarted] = useState(false);
  const [showStart, setShowStart] = useState(true);
  const [view, setView] = useState<View>({ kind: 'home' });
  const [overlay, setOverlay] = useState<null | 'grid' | 'activity'>(null);
  const [line, setLine] = useState<{ id: number; text: string }>({ id: 0, text: GREETING });
  const [homeSphere, setHomeSphere] = useState<SphereState>('idle');
  const [activity, setActivity] = useState<ActivityEntry[]>(() => seedActivity());

  const nav = useRef(0);
  const submitRef = useRef<(text: string) => void>(() => {});
  const goHomeRef = useRef<(say: boolean) => void>(() => {});
  const micRef = useRef<() => void>(() => {});

  const rec = useRecognition((text) => submitRef.current(text));
  micRef.current = rec.start;

  const speakHome = useCallback(
    async (text: string, token: number) => {
      setHomeSphere('speaking');
      const p = speak(text);
      if (muted || !supported) await delay(speechMs(text));
      else await p;
      if (nav.current !== token) return;
      setHomeSphere('idle');
    },
    [speak, muted, supported]
  );

  const addActivity = useCallback((agent: string, text: string, accent: string) => {
    setActivity((prev) => [
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, time: nowTime(), agent, text, accent },
      ...prev,
    ]);
  }, []);

  const openView = useCallback(
    (v: View) => {
      nav.current += 1;
      cancel();
      setOverlay(null);
      setView(v);
    },
    [cancel]
  );

  const openAgent = useCallback((id: AgentId) => openView({ kind: 'agent', id }), [openView]);

  const goHome = useCallback(
    (say: boolean) => {
      const token = ++nav.current;
      cancel();
      setView({ kind: 'home' });
      setHomeSphere('idle');
      if (say) {
        setLine({ id: token, text: 'Anything else?' });
        speakHome('Anything else?', token);
      } else {
        setLine({ id: token, text: GREETING });
      }
    },
    [cancel, speakHome]
  );
  goHomeRef.current = goHome;

  const submit = useCallback(
    (raw: string) => {
      const q = raw.trim();
      if (!q || !started) return;
      const intent = resolveIntent(q);

      if (intent.kind === 'agent') {
        openAgent(intent.agentId);
        return;
      }
      if (intent.kind === 'multi') {
        openView({ kind: 'multi' });
        return;
      }
      if (intent.kind === 'approval') {
        openView({ kind: 'approval' });
        return;
      }
      if (intent.kind === 'grid') {
        setOverlay('grid');
        return;
      }

      const token = ++nav.current;
      cancel();
      setView({ kind: 'home' });
      setHomeSphere('idle');
      const text = intent.kind === 'closing' ? CLOSING : FALLBACK;
      setLine({ id: token, text });
      speakHome(text, token);
    },
    [started, openAgent, openView, cancel, speakHome]
  );
  submitRef.current = submit;

  const start = () => {
    setStarted(true);
    window.setTimeout(() => setShowStart(false), 520);
    const token = ++nav.current;
    setLine({ id: token, text: GREETING });
    try {
      window.speechSynthesis?.getVoices();
    } catch {
      /* noop */
    }
    speakHome(GREETING, token);
  };

  const handleAgentDone = useCallback(
    (agent: AgentConfig) => {
      addActivity(agent.name, agent.activity, agent.accent);
      goHome(true);
    },
    [addActivity, goHome]
  );

  const handleMultiDone = useCallback(() => {
    addActivity('Exztra', 'coordinated 4 agents on the November profit bridge', '#E11D48');
  }, [addActivity]);

  const handleApprovalDone = useCallback(
    (sent: boolean) => {
      addActivity(
        'Email',
        sent
          ? 'sent the Aurex Motors follow-up after your approval'
          : 'discarded the Aurex Motors draft — nothing was sent',
        '#F43F5E'
      );
      goHome(true);
    },
    [addActivity, goHome]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (overlay) {
          setOverlay(null);
          return;
        }
        if (view.kind !== 'home') {
          goHomeRef.current(false);
        }
        return;
      }
      if (e.code === 'Space' && started && !overlay && view.kind === 'home') {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) {
          e.preventDefault();
          micRef.current();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [overlay, view, started]);

  const sphere = useMemo<SphereState>(
    () => (rec.state === 'listening' || rec.state === 'starting' ? 'listening' : homeSphere),
    [rec.state, homeSphere]
  );

  const sidebarActive: 'home' | 'agents' | 'activity' | null =
    overlay === 'grid' ? 'agents' : overlay === 'activity' ? 'activity' : view.kind === 'home' ? 'home' : null;

  return (
    <LazyMotion features={domAnimation} strict>
      <div className="relative h-full w-full overflow-hidden">
      <Sidebar
        active={sidebarActive}
        viewKey={view.kind === 'agent' ? `agent-${view.id}` : view.kind}
        onHome={() => goHome(false)}
        onAgents={() => {
          cancel();
          setOverlay('grid');
        }}
        onActivity={() => setOverlay('activity')}
        onQuick={(q) => submit(q)}
        muted={muted}
        onToggleMute={() => setMuted(!muted)}
        voiceSupported={supported}
      />

      <main className="absolute inset-y-0 left-14 right-0 z-0">
        <AnimatePresence mode="sync" initial={false}>
          {view.kind === 'home' ? (
            <Layer key="home">
              <Orchestrator
                line={line}
                sphere={sphere}
                onSubmit={submit}
                onMic={rec.start}
                recState={rec.state}
                recError={rec.error}
                interim={rec.interim}
                micSupported={rec.supported}
              />
            </Layer>
          ) : view.kind === 'agent' ? (
            <Layer key={`agent-${view.id}`}>
              <AgentWorkspace
                agent={AGENT_BY_ID[view.id]}
                voice={voice}
                onDone={handleAgentDone}
                onBack={() => goHome(false)}
              />
            </Layer>
          ) : view.kind === 'multi' ? (
            <Layer key="multi">
              <MultiAgentFlow
                voice={voice}
                onBack={() => goHome(false)}
                onApproval={() => openView({ kind: 'approval' })}
                onGrid={() => setOverlay('grid')}
                onDone={handleMultiDone}
              />
            </Layer>
          ) : (
            <Layer key="approval">
              <ApprovalFlow voice={voice} onBack={() => goHome(false)} onDone={handleApprovalDone} />
            </Layer>
          )}
        </AnimatePresence>
      </main>

      {started && view.kind !== 'home' ? (
        <MiniComposer
          onSubmit={submit}
          onMic={rec.start}
          recState={rec.state}
          recError={rec.error}
          interim={rec.interim}
          micSupported={rec.supported}
        />
      ) : null}

      <AnimatePresence>
        {overlay === 'grid' ? (
          <AgentsGrid
            key="grid"
            onClose={() => setOverlay(null)}
            onPick={(id) => openAgent(id)}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {overlay === 'activity' ? (
          <ActivityDrawer key="activity" entries={activity} onClose={() => setOverlay(null)} />
        ) : null}
      </AnimatePresence>

      {showStart ? <StartOverlay closing={started} onStart={start} /> : null}
      </div>
    </LazyMotion>
  );
}
