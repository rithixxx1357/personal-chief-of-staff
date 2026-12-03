import type { ReactNode } from 'react';
import { m } from 'framer-motion';
import type { AgentConfig } from '../types';
import { EASE_POP } from '../lib/motion';
import Chart from './Chart';
import DataTable from './DataTable';
import KpiBlock from './KpiBlock';

function Section({
  delay,
  children,
  className = '',
}: {
  delay: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <m.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_POP, delay }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export default function ReportPanel({
  agent,
  reveal,
}: {
  agent: AgentConfig;
  reveal: boolean;
}) {
  const compact = agent.mode === 'compact';
  const findings = compact ? agent.findings.slice(0, 2) : agent.findings;
  const showTable = agent.table && (!compact || !agent.chart);
  let step = 0;
  const next = () => step++ * 0.16;

  return (
    <div className="min-w-0">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-[color:var(--line)] pb-3">
        <div className="min-w-0">
          <div className="label">{agent.period}</div>
          <h2 className="mt-1 text-[26px] font-light leading-tight tracking-[-0.02em] text-[color:var(--ink)]">
            {agent.reportTitle}
          </h2>
        </div>
        <div className="flex items-center gap-3 pb-1">
          <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-[color:var(--ink2)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
            Verified
          </span>
          <span className="text-[10px] text-[color:var(--ink2)] opacity-50">·</span>
          <span className="text-[10px] uppercase tracking-[0.12em] text-[color:var(--ink2)]">
            {agent.name} · Nov 2026
          </span>
        </div>
      </header>

      {!reveal ? (
        <div className="mt-6 space-y-4" aria-hidden>
          <div className="h-[74px] animate-pulse rounded bg-white/30" />
          <div className="h-[210px] animate-pulse rounded bg-white/20" />
        </div>
      ) : (
        <>
          <Section delay={next()} className="mt-4">
            <div className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-[color:var(--line)] py-4 lg:grid-cols-4">
              {agent.kpis.map((k, i) => (
                <KpiBlock key={k.label} kpi={k} delay={150 + i * 110} />
              ))}
            </div>
          </Section>

          {agent.chart ? (
            <Section delay={next()} className="mt-6">
              <Chart spec={agent.chart} accent={agent.accent} height={228} />
            </Section>
          ) : null}

          {agent.secondary ? (
            <Section delay={next()} className="mt-6 border-t border-[color:var(--line-soft)] pt-5">
              <Chart spec={agent.secondary} accent={agent.accent} height={196} />
            </Section>
          ) : null}

          {showTable && agent.table ? (
            <Section delay={next()} className="mt-6 border-t border-[color:var(--line-soft)] pt-5">
              <DataTable spec={agent.table} />
            </Section>
          ) : null}

          <Section delay={next()} className="mt-6 border-t border-[color:var(--line)] pt-4">
            <h4 className="label">Findings</h4>
            <ol className="mt-2 space-y-2.5">
              {findings.map((f, i) => (
                <li key={i} className="flex gap-3 text-[12.5px] leading-relaxed text-[color:var(--ink)]">
                  <span className="num mt-[2px] shrink-0 text-[10px] text-[color:var(--accent)]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[color:var(--ink2)]">{f}</span>
                </li>
              ))}
            </ol>
          </Section>

          <Section delay={next()} className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="label">Sources</span>
            {agent.sources.map((s, i) => (
              <span key={s} className="flex items-center gap-2 text-[10.5px] text-[color:var(--ink2)]">
                {i > 0 ? <span className="opacity-40">·</span> : null}
                <span className="num tracking-wide">{s}</span>
              </span>
            ))}
          </Section>
        </>
      )}
    </div>
  );
}
