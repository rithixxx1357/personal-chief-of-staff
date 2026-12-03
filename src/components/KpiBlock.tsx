import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { Kpi } from '../types';
import { fmt } from '../lib/format';
import { useCountUp } from '../hooks/useTypewriter';

export default function KpiBlock({
  kpi,
  delay = 0,
}: {
  kpi: Kpi;
  delay?: number;
}) {
  const negative = /^[−-]/.test(kpi.value);
  const counted = useCountUp(kpi.num ?? 0, 900, delay, kpi.num !== undefined);
  const shown =
    kpi.num !== undefined && kpi.fmt
      ? `${negative ? '−' : ''}${fmt(counted, kpi.fmt)}`
      : kpi.value;

  const tone =
    kpi.dir === 'flat' || kpi.good === undefined
      ? 'text-[color:var(--ink2)]'
      : kpi.good
        ? 'text-[color:var(--ink)]'
        : 'text-[color:var(--accent)]';

  const Icon = kpi.dir === 'up' ? ArrowUpRight : kpi.dir === 'down' ? ArrowDownRight : Minus;

  return (
    <div className="min-w-0">
      <div className="label truncate">{kpi.label}</div>
      <div className="num mt-1.5 whitespace-nowrap text-[30px] font-light leading-none tracking-[-0.03em] text-[color:var(--ink)]">
        {shown}
      </div>
      <div className={`mt-2 flex items-center gap-1.5 text-[11px] ${tone}`}>
        {kpi.dir ? <Icon size={12} strokeWidth={1.5} aria-hidden /> : null}
        <span className="truncate">{kpi.delta ?? '\u00a0'}</span>
        {kpi.tag ? (
          <span
            className="ml-auto shrink-0 text-[9px] uppercase tracking-[0.12em] text-[color:var(--ink2)] opacity-70"
            title={kpi.tag === 'Verified' ? 'Reconciled to ledger' : 'Modelled estimate'}
          >
            {kpi.tag}
          </span>
        ) : null}
      </div>
    </div>
  );
}
