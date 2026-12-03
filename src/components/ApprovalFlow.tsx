import { useEffect, useState } from 'react';
import { m } from 'framer-motion';
import { Check, Pencil, ShieldCheck, X } from 'lucide-react';
import type { TableSpec, VoiceApi } from '../types';
import { APPROVAL_DRAFT, INVOICE_ROWS } from '../data/company';
import { APPROVAL } from '../data/scripts';
import { narrate } from '../lib/narrate';
import { useSession } from '../lib/session';
import { delay, nowTime } from '../lib/format';
import { EASE_POP } from '../lib/motion';
import VoiceSphere, { type SphereState } from './VoiceSphere';
import DataTable from './DataTable';

const INVOICE_TABLE: TableSpec = {
  title: 'Overdue invoices · ₹1.46 Cr across 7 accounts',
  statusKey: 'status',
  columns: [
    { key: 'customer', label: 'Customer' },
    { key: 'id', label: 'Invoice' },
    { key: 'amount', label: 'Amount', align: 'right', fmt: 'l' },
    { key: 'days', label: 'Days', align: 'right' },
    { key: 'status', label: 'Status' },
  ],
  rows: INVOICE_ROWS,
};

type Phase = 'thinking' | 'ready' | 'editing' | 'sending' | 'sent' | 'rejected';

const STATUS_LABEL: Record<Phase, string> = {
  thinking: 'Preparing draft',
  ready: 'Awaiting approval',
  editing: 'Editing draft',
  sending: 'Sending',
  sent: 'Sent after your approval',
  rejected: 'Draft discarded',
};

export default function ApprovalFlow({
  voice,
  onBack,
  onDone,
}: {
  voice: VoiceApi;
  onBack: () => void;
  onDone: (sent: boolean) => void;
}) {
  const { begin, cancel } = useSession();
  const [sphere, setSphere] = useState<SphereState>('thinking');
  const [phase, setPhase] = useState<Phase>('thinking');
  const [body, setBody] = useState(APPROVAL_DRAFT.body);
  const [sentAt, setSentAt] = useState('');

  useEffect(() => {
    const s = begin();
    (async () => {
      await delay(700);
      if (!s.alive()) return;
      await narrate(voice, APPROVAL.spoken, setSphere, s.alive);
      if (!s.alive()) return;
      setPhase('ready');
    })();
    return () => {
      cancel();
      voice.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const approve = async () => {
    const s = begin();
    setPhase('sending');
    await delay(900);
    if (!s.alive()) return;
    setSentAt(nowTime());
    setPhase('sent');
    await narrate(voice, `${APPROVAL.success} A reminder is scheduled in three days if payment does not arrive.`, setSphere, s.alive);
    if (!s.alive()) return;
    onDone(true);
  };

  const reject = async () => {
    const s = begin();
    setPhase('rejected');
    await narrate(voice, APPROVAL.rejected, setSphere, s.alive);
    if (!s.alive()) return;
    onDone(false);
  };

  const done = phase === 'sent' || phase === 'rejected';

  return (
    <div className="grid h-full grid-cols-1 gap-6 px-6 pt-5 md:grid-cols-[236px_minmax(0,1fr)] md:gap-8 md:px-8 md:pt-6 xl:grid-cols-[300px_minmax(0,1fr)] xl:gap-12 xl:px-10">
      <aside className="flex min-w-0 flex-col items-start">
        <div className="flex w-full items-start gap-5 md:block">
          <VoiceSphere accent="#F43F5E" state={sphere} size={150} className="shrink-0 md:mb-5" />
          <div className="min-w-0">
            <div className="label">Agent 04</div>
            <h1 className="mt-1 text-[30px] font-light leading-none tracking-[-0.03em] text-[color:var(--ink)]">
              Email
            </h1>
            <p className="mt-1.5 text-[12px] text-[color:var(--ink2)]">Inbox and correspondence</p>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[color:var(--ink2)]">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{
                  background:
                    phase === 'sent' ? '#15803D' : phase === 'rejected' ? 'rgba(0,0,0,0.3)' : '#B45309',
                }}
              />
              {STATUS_LABEL[phase]}
            </p>
          </div>
        </div>

        <div className="mt-6 w-full border-t border-[color:var(--line)] pt-4">
          <div className="flex items-start gap-2 text-[12px] leading-relaxed text-[color:var(--ink2)]">
            <ShieldCheck size={14} strokeWidth={1.5} className="mt-0.5 shrink-0 text-[color:var(--accent)]" />
            <span>{APPROVAL.note}</span>
          </div>
          <p className="mt-4 text-[11.5px] leading-relaxed text-[color:var(--ink2)]">
            Drafted from 7 overdue invoices. The first follow-up targets Aurex Motors — the largest and oldest
            balance, and also a renewal risk.
          </p>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="mt-5 text-[11px] text-[color:var(--ink2)] underline-offset-4 transition-colors hover:text-[color:var(--ink)] hover:underline"
        >
          Back to Exztra
        </button>
      </aside>

      <div className="min-h-0 overflow-y-auto pb-28 pr-1 scroll-thin">
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-[color:var(--line)] pb-3">
          <div className="min-w-0">
            <div className="label">Approval required · nothing is sent without you</div>
            <h2 className="mt-1 text-[26px] font-light leading-tight tracking-[-0.02em] text-[color:var(--ink)]">
              {APPROVAL.title}
            </h2>
          </div>
          <span className="flex items-center gap-1.5 pb-1 text-[10px] uppercase tracking-[0.12em] text-[color:var(--ink2)]">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{
                background: phase === 'sent' ? '#15803D' : phase === 'rejected' ? 'rgba(0,0,0,0.3)' : '#B45309',
              }}
            />
            {STATUS_LABEL[phase]}
          </span>
        </header>

        {phase === 'thinking' ? (
          <div className="mt-6 space-y-4" aria-hidden>
            <div className="h-[150px] animate-pulse rounded bg-white/30" />
            <div className="h-[180px] animate-pulse rounded bg-white/20" />
          </div>
        ) : (
          <m.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_POP }}
          >
            <div className="mt-5">
              <DataTable spec={INVOICE_TABLE} />
            </div>

            <div className="mt-6 border-t border-[color:var(--line)] pt-4">
              <div className="flex items-baseline justify-between gap-3">
                <h4 className="text-[13px] font-medium text-[color:var(--ink)]">Draft follow-up</h4>
                <span className="label">Aurex Motors · INV-2026-1187</span>
              </div>

              <div className="mt-2 border border-[color:var(--line)] bg-white/25 p-4">
                <dl className="grid grid-cols-[56px_minmax(0,1fr)] gap-x-3 gap-y-1 text-[11.5px]">
                  <dt className="text-[color:var(--ink2)]">To</dt>
                  <dd className="truncate text-[color:var(--ink)]">{APPROVAL_DRAFT.to}</dd>
                  <dt className="text-[color:var(--ink2)]">Cc</dt>
                  <dd className="truncate text-[color:var(--ink)]">{APPROVAL_DRAFT.cc}</dd>
                  <dt className="text-[color:var(--ink2)]">Subject</dt>
                  <dd className="text-[color:var(--ink)]">{APPROVAL_DRAFT.subject}</dd>
                </dl>

                <div className="my-3 h-px bg-[color:var(--line-soft)]" />

                {phase === 'editing' ? (
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    spellCheck={false}
                    aria-label="Edit draft email"
                    className="block h-[220px] w-full resize-none border-0 bg-transparent p-0 text-[12px] leading-relaxed text-[color:var(--ink)] outline-none"
                  />
                ) : (
                  <pre className="whitespace-pre-wrap font-sans text-[12px] leading-relaxed text-[color:var(--ink2)]">
                    {body}
                  </pre>
                )}
              </div>

              {phase === 'sent' ? (
                <div className="mt-4 flex items-center gap-2 text-[12px] text-[color:var(--ink)]">
                  <Check size={14} strokeWidth={2} className="text-[#15803D]" />
                  {APPROVAL.success}
                  <span className="num ml-1 text-[10.5px] text-[color:var(--ink2)]">at {sentAt}</span>
                </div>
              ) : phase === 'rejected' ? (
                <div className="mt-4 flex items-center gap-2 text-[12px] text-[color:var(--ink2)]">
                  <X size={14} strokeWidth={2} />
                  {APPROVAL.rejected}
                </div>
              ) : (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {phase === 'editing' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setPhase('ready')}
                        className="btn bg-[color:var(--ink)] text-white hover:bg-black"
                      >
                        <Check size={13} strokeWidth={2} />
                        Save draft
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBody(APPROVAL_DRAFT.body);
                          setPhase('ready');
                        }}
                        className="btn text-[color:var(--ink2)] hover:text-[color:var(--ink)]"
                      >
                        Cancel edit
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={approve}
                        className="btn bg-[color:var(--accent)] text-white hover:bg-[color:var(--deep)]"
                      >
                        <Check size={13} strokeWidth={2} />
                        Approve &amp; send
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhase('editing')}
                        className="btn border border-[color:var(--line)] text-[color:var(--ink)] hover:bg-white/40"
                      >
                        <Pencil size={12} strokeWidth={1.5} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={reject}
                        className="btn text-[color:var(--ink2)] hover:text-[color:var(--accent)]"
                      >
                        <X size={13} strokeWidth={1.5} />
                        Reject
                      </button>
                    </>
                  )}
                </div>
              )}

              <p className="mt-3 text-[10.5px] text-[color:var(--ink2)] opacity-80">
                Approving sends the email from accounts@meridianprecision.in and writes an entry to Activity.
              </p>
            </div>
          </m.div>
        )}

        {done ? null : (
          <p className="mt-4 text-[10.5px] text-[color:var(--ink2)] opacity-70">
            Press Esc to return to Exztra at any point — the draft is kept.
          </p>
        )}
      </div>
    </div>
  );
}
