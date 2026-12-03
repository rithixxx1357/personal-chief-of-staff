import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import type { Row, TableSpec } from '../types';
import { fmt } from '../lib/format';

const GOOD = new Set(['Success', 'Closed', 'Matched', 'Done', 'Paid', 'Cleared']);
const WARN = new Set([
  'Awaiting approval',
  'Pending',
  'Review',
  'Open',
  'Reminder',
  'Retried',
  'Action needed',
  'Scheduled',
  'Held',
]);
const BAD = new Set(['Escalate', 'Overdue', 'Urgent', 'Failed', 'Blocked']);

function statusTone(status: string): string {
  if (GOOD.has(status)) return '#15803D';
  if (BAD.has(status)) return 'var(--accent)';
  if (WARN.has(status)) return '#B45309';
  return '#8A8A99';
}

export default function DataTable({ spec }: { spec: TableSpec }) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [dir, setDir] = useState<'asc' | 'desc'>('asc');

  const rows = useMemo(() => {
    if (!sortKey) return spec.rows;
    const col = spec.columns.find((c) => c.key === sortKey);
    const numeric = col?.fmt !== undefined || typeof spec.rows[0]?.[sortKey] === 'number';
    const sorted = [...spec.rows].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (numeric) return Number(av) - Number(bv);
      return String(av).localeCompare(String(bv));
    });
    return dir === 'asc' ? sorted : sorted.reverse();
  }, [spec.rows, spec.columns, sortKey, dir]);

  const toggle = (key: string) => {
    if (sortKey === key) setDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setDir('asc');
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-baseline justify-between gap-4">
        <h4 className="text-[13px] font-medium text-[color:var(--ink)]">{spec.title}</h4>
        <span className="label shrink-0">Sortable</span>
      </div>

      <div className="mt-2 w-full overflow-x-auto scroll-thin">
        <table className="w-full min-w-[420px] border-collapse text-[12px]">
          <thead>
            <tr className="border-b border-[color:var(--line)]">
              {spec.columns.map((c) => {
                const active = sortKey === c.key;
                const Icon = active ? (dir === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    className={`label whitespace-nowrap py-1.5 font-medium ${
                      c.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggle(c.key)}
                      className={`inline-flex items-center gap-1 transition-colors hover:text-[color:var(--ink)] ${
                        active ? 'text-[color:var(--ink)]' : ''
                      } ${c.align === 'right' ? 'flex-row-reverse' : ''}`}
                      aria-label={`Sort by ${c.label}`}
                    >
                      <Icon size={11} strokeWidth={1.5} aria-hidden />
                      {c.label}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((r: Row, i) => (
              <tr
                key={i}
                className="border-b border-[color:var(--line-soft)] transition-colors last:border-0 hover:bg-white/45"
              >
                {spec.columns.map((c) => {
                  const v = r[c.key];
                  if (spec.statusKey === c.key) {
                    const s = String(v);
                    return (
                      <td key={c.key} className="whitespace-nowrap py-2 pr-3 last:pr-0">
                        <span className="inline-flex items-center gap-1.5 text-[color:var(--ink2)]">
                          <span
                            className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ background: statusTone(s) }}
                          />
                          {s}
                        </span>
                      </td>
                    );
                  }
                  const numeric = c.fmt !== undefined || typeof v === 'number';
                  return (
                    <td
                      key={c.key}
                      className={`whitespace-nowrap py-2 pr-3 last:pr-0 ${
                        c.align === 'right' ? 'num text-right' : 'text-left'
                      } ${numeric ? 'text-[color:var(--ink)]' : 'text-[color:var(--ink)]'}`}
                    >
                      {c.fmt && typeof v === 'number' ? fmt(v, c.fmt) : String(v)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
