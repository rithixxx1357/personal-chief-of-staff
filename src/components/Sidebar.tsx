import { useEffect, useState } from 'react';
import {
  Activity,
  Bot,
  Home,
  Volume2,
  VolumeX,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { QUICK_ACTIONS } from '../data/scripts';

type Props = {
  active: 'home' | 'agents' | 'activity' | null;
  viewKey: string;
  onHome: () => void;
  onAgents: () => void;
  onActivity: () => void;
  onQuick: (query: string) => void;
  muted: boolean;
  onToggleMute: () => void;
  voiceSupported: boolean;
};

function RailButton({
  icon: Icon,
  label,
  onClick,
  active,
  pressed,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  active?: boolean;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      className={`group relative flex h-10 w-10 items-center justify-center rounded-md transition-colors ${
        active
          ? 'bg-white/70 text-[color:var(--ink)]'
          : 'text-[color:var(--ink2)] hover:bg-white/60 hover:text-[color:var(--ink)]'
      }`}
    >
      <Icon size={17} strokeWidth={1.5} />
      <span className="pointer-events-none absolute left-[46px] z-50 whitespace-nowrap rounded border border-[color:var(--line)] bg-white/90 px-2 py-1 text-[9.5px] uppercase tracking-[0.12em] text-[color:var(--ink2)] opacity-0 shadow-sm backdrop-blur transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        {label}
      </span>
    </button>
  );
}

export default function Sidebar({
  active,
  viewKey,
  onHome,
  onAgents,
  onActivity,
  onQuick,
  muted,
  onToggleMute,
  voiceSupported,
}: Props) {
  const [open, setOpen] = useState<null | 'quick' | 'voice'>(null);

  useEffect(() => {
    setOpen(null);
  }, [viewKey]);

  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(null)}
          className="fixed inset-0 z-20 cursor-default"
          tabIndex={-1}
        />
      ) : null}

      <nav
        aria-label="Primary"
        className="fixed left-0 top-0 z-30 flex h-full w-14 flex-col items-center border-r border-[color:var(--line)] bg-white/30 py-4 backdrop-blur-md"
      >
        <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-full border border-[color:var(--line)]">
          <span className="h-2 w-2 rounded-full bg-[color:var(--accent)]" />
        </div>

        <div className="flex flex-col items-center gap-1">
          <RailButton icon={Home} label="Home" onClick={onHome} active={active === 'home'} />
          <RailButton icon={Bot} label="Agents" onClick={onAgents} active={active === 'agents'} />

          <div className="relative">
            <RailButton
              icon={Zap}
              label="Quick actions"
              onClick={() => setOpen((o) => (o === 'quick' ? null : 'quick'))}
              active={open === 'quick'}
            />
            {open === 'quick' ? (
              <div className="absolute left-[46px] top-0 z-40 w-[248px] rounded-md border border-[color:var(--line)] bg-white/85 p-1.5 shadow-[0_8px_28px_rgba(11,11,16,0.08)] backdrop-blur-xl">
                <div className="label px-2 py-1.5">Quick actions</div>
                {QUICK_ACTIONS.map((q) => (
                  <button
                    key={q.label}
                    type="button"
                    onClick={() => {
                      setOpen(null);
                      onQuick(q.query);
                    }}
                    className="block w-full rounded px-2 py-1.5 text-left text-[11.5px] text-[color:var(--ink2)] transition-colors hover:bg-white/70 hover:text-[color:var(--ink)]"
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <RailButton
            icon={Activity}
            label="Activity"
            onClick={onActivity}
            active={active === 'activity'}
          />

          <div className="relative">
            <RailButton
              icon={muted ? VolumeX : Volume2}
              label="Voice settings"
              onClick={() => setOpen((o) => (o === 'voice' ? null : 'voice'))}
              active={open === 'voice'}
              pressed={muted}
            />
            {open === 'voice' ? (
              <div className="absolute bottom-0 left-[46px] z-40 w-[240px] rounded-md border border-[color:var(--line)] bg-white/85 p-3 shadow-[0_8px_28px_rgba(11,11,16,0.08)] backdrop-blur-xl">
                <div className="label">Voice settings</div>
                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-pressed={muted}
                  className="mt-2 flex w-full items-center justify-between gap-3 rounded px-1 py-1 text-left"
                >
                  <span className="text-[11.5px] text-[color:var(--ink)]">
                    {muted ? 'Voice muted' : 'Voice on'}
                  </span>
                  <span
                    className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                      muted ? 'bg-[rgba(0,0,0,0.18)]' : 'bg-[color:var(--accent)]'
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 rounded-full bg-white transition-transform ${
                        muted ? 'translate-x-0.5' : 'translate-x-3.5'
                      }`}
                    />
                  </span>
                </button>
                <p className="mt-2 text-[10px] leading-relaxed text-[color:var(--ink2)]">
                  {voiceSupported
                    ? 'The sphere keeps moving when muted. Audio uses your system voice — no network calls.'
                    : 'Speech is unavailable in this browser. Everything else still works.'}
                </p>
                <p className="mt-2 text-[9.5px] uppercase tracking-[0.12em] text-[color:var(--ink2)] opacity-70">
                  Space = push to talk
                </p>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-auto flex flex-col items-center gap-2">
          <span className="text-[8.5px] uppercase tracking-[0.16em] text-[color:var(--ink2)] opacity-50">
            v1.0
          </span>
        </div>
      </nav>
    </>
  );
}
