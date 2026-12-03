import type { AgentId } from '../types';
import { AGENTS } from '../data/agents';

export type Intent =
  | { kind: 'agent'; agentId: AgentId }
  | { kind: 'multi' }
  | { kind: 'approval' }
  | { kind: 'grid' }
  | { kind: 'closing' }
  | { kind: 'unknown' };

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const PATTERNS: { re: RegExp; intent: Intent }[] = [
  {
    re: /(profit|margin).*(bridge|waterfall|attribution)|(bridge|waterfall).*(profit|margin)/,
    intent: { kind: 'agent', agentId: 'analytics' },
  },
  {
    re: /(profit|margin).*(drop|fall|fell|down|decline|why|reason)|why.*(profit|margin)/,
    intent: { kind: 'multi' },
  },
  {
    re: /(chase|overdue|follow up|followup|dunning|remind|collect|pursue).*(invoice|payment|receivable)|invoice.*(chase|overdue|follow)/,
    intent: { kind: 'approval' },
  },
  {
    re: /(show|list|see|open).*(all )?(the )?agents|agent.*(list|grid|all)|who.*(working|active)/,
    intent: { kind: 'grid' },
  },
  {
    re: /^(goodbye|bye|shut ?down|stop|exit|close|that s all|thank you)/,
    intent: { kind: 'closing' },
  },
];

export function resolveIntent(raw: string): Intent {
  const q = norm(raw);
  if (!q) return { kind: 'unknown' };

  for (const p of PATTERNS) {
    if (p.re.test(q)) return p.intent;
  }

  const words = q.split(' ');
  let best: { id: AgentId; score: number } | null = null;

  for (const a of AGENTS) {
    let score = 0;
    for (const t of a.triggers) {
      const tt = norm(t);
      if (!tt) continue;
      if (tt.length <= 3) {
        if (words.includes(tt)) score += 4;
        continue;
      }
      if (q === tt) score += 8;
      else if (q.includes(tt)) score += tt.includes(' ') ? 5 : 3;
      else if (words.some((w) => w.length >= 4 && (tt.startsWith(w) || w.startsWith(tt)))) score += 1;
    }
    if (score > 0 && (!best || score > best.score)) best = { id: a.id, score };
  }

  if (best && best.score >= 3) return { kind: 'agent', agentId: best.id };
  return { kind: 'unknown' };
}

export function agentByName(raw: string): AgentId | null {
  const q = norm(raw);
  if (!q) return null;
  for (const a of AGENTS) {
    if (q === norm(a.name) || q.includes(norm(a.name))) return a.id;
  }
  return null;
}
