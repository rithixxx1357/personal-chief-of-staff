import { useState } from 'react';
import { ArrowUp, Mic, MicOff } from 'lucide-react';
import VoiceSphere, { type SphereState } from './VoiceSphere';
import { useTypewriter } from '../hooks/useTypewriter';
import type { RecState } from '../hooks/useRecognition';

function TypedLine({ text }: { text: string }) {
  const typed = useTypewriter(text, 90, true);
  return (
    <p className="mt-5 min-h-[46px] max-w-[600px] text-center text-[14px] leading-relaxed text-[color:var(--ink2)]">
      {typed}
      {typed.length < text.length ? (
        <span className="ml-0.5 inline-block h-3.5 w-[1.5px] animate-pulse bg-[color:var(--accent)] align-middle" />
      ) : null}
    </p>
  );
}

const STATUS: Record<SphereState, string> = {
  idle: 'Ready',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
};

export default function Orchestrator({
  line,
  sphere,
  onSubmit,
  onMic,
  recState,
  recError,
  interim,
  micSupported,
}: {
  line: { id: number; text: string };
  sphere: SphereState;
  onSubmit: (text: string) => void;
  onMic: () => void;
  recState: RecState;
  recError: string | null;
  interim: string;
  micSupported: boolean;
}) {
  const [value, setValue] = useState('');
  const listening = recState === 'listening' || recState === 'starting';

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between gap-4 px-6 pt-4 lg:px-10">
        <span className="label">Exztra</span>
        <span className="label">Meridian Precision Engineering · November 2026</span>
      </header>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6 pb-10">
        <VoiceSphere accent="#E11D48" state={sphere} size={278} />

        <h1 className="mt-2 text-[40px] font-light leading-none tracking-[-0.04em] text-[color:var(--ink)]">
          Exztra
        </h1>

        <p className="mt-2 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[color:var(--ink2)]">
          <span
            className="inline-block h-1.5 w-1.5 rounded-full"
            style={{ background: sphere === 'idle' ? '#15803D' : 'var(--accent)' }}
          />
          {listening ? 'Listening' : STATUS[sphere]}
        </p>

        <TypedLine key={line.id} text={line.text} />

        {interim ? (
          <p className="mt-1 max-w-[600px] text-center text-[12px] italic text-[color:var(--ink2)]">
            “{interim}”
          </p>
        ) : null}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const q = value.trim();
            if (!q) return;
            setValue('');
            onSubmit(q);
          }}
          className="mt-6 flex w-full max-w-[620px] items-center gap-1.5 rounded-full border border-[color:var(--line)] bg-white/50 py-1.5 pl-5 pr-1.5 backdrop-blur-md transition-colors focus-within:border-[rgba(225,29,72,0.45)]"
        >
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Ask Exztra anything…"
            aria-label="Ask Exztra"
            className="min-w-0 flex-1 bg-transparent text-[13.5px] text-[color:var(--ink)] outline-none placeholder:text-[color:var(--ink2)] placeholder:opacity-70"
          />

          <button
            type="button"
            onClick={onMic}
            aria-label={listening ? 'Stop voice input' : 'Start voice input'}
            aria-pressed={listening}
            title={micSupported ? 'Click to speak, or hold Space' : 'Voice input is not supported in this browser'}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
              listening
                ? 'bg-[color:var(--accent)] text-white'
                : 'text-[color:var(--ink2)] hover:bg-white/70 hover:text-[color:var(--ink)]'
            }`}
          >
            {micSupported ? (
              <Mic size={15} strokeWidth={1.5} className={listening ? 'animate-pulse' : ''} />
            ) : (
              <MicOff size={15} strokeWidth={1.5} />
            )}
          </button>

          <button
            type="submit"
            aria-label="Send"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color:var(--ink)] text-white transition-colors hover:bg-[color:var(--accent)] disabled:opacity-40"
            disabled={!value.trim()}
          >
            <ArrowUp size={16} strokeWidth={1.75} />
          </button>
        </form>

        <p
          className={`mt-3 h-4 text-[11px] ${
            recError ? 'text-[color:var(--accent)]' : 'text-[color:var(--ink2)] opacity-70'
          }`}
          role="status"
        >
          {recError ?? 'Space to talk · or type a request'}
        </p>
      </div>
    </div>
  );
}
