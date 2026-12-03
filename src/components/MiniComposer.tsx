import { useState } from 'react';
import { ArrowUp, Mic, MicOff } from 'lucide-react';
import type { RecState } from '../hooks/useRecognition';

export default function MiniComposer({
  onSubmit,
  onMic,
  recState,
  recError,
  interim,
  micSupported,
}: {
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
    <div className="fixed bottom-0 left-14 right-0 z-20 border-t border-[color:var(--line)] bg-white/40 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[1240px] items-center gap-3 px-6 py-2.5 lg:px-10">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const q = value.trim();
            if (!q) return;
            setValue('');
            onSubmit(q);
          }}
          className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full border border-[color:var(--line)] bg-white/55 py-1 pl-4 pr-1 focus-within:border-[rgba(225,29,72,0.45)]"
        >
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={interim ? `“${interim}”` : 'Jump to another agent, or ask a follow-up…'}
            aria-label="Ask Exztra or jump to an agent"
            className="min-w-0 flex-1 bg-transparent text-[12.5px] text-[color:var(--ink)] outline-none placeholder:text-[color:var(--ink2)] placeholder:opacity-70"
          />
          <button
            type="button"
            onClick={onMic}
            aria-label={listening ? 'Stop voice input' : 'Start voice input'}
            aria-pressed={listening}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
              listening
                ? 'bg-[color:var(--accent)] text-white'
                : 'text-[color:var(--ink2)] hover:bg-white/70 hover:text-[color:var(--ink)]'
            }`}
          >
            {micSupported ? (
              <Mic size={14} strokeWidth={1.5} className={listening ? 'animate-pulse' : ''} />
            ) : (
              <MicOff size={14} strokeWidth={1.5} />
            )}
          </button>
          <button
            type="submit"
            aria-label="Send"
            disabled={!value.trim()}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[color:var(--ink)] text-white transition-colors hover:bg-[color:var(--accent)] disabled:opacity-40"
          >
            <ArrowUp size={15} strokeWidth={1.75} />
          </button>
        </form>

        <p
          className={`hidden shrink-0 text-[10.5px] sm:block ${
            recError ? 'text-[color:var(--accent)]' : 'text-[color:var(--ink2)] opacity-70'
          }`}
          role="status"
        >
          {recError ?? 'Esc to go back'}
        </p>
      </div>
    </div>
  );
}
