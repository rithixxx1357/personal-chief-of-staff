import type { Kpi } from '../types';

export const GREETING =
  'Good morning. Exztra online. Meridian is running at seventy-one percent efficiency today. What would you like to look at?';

export const CLOSING = 'Exztra. Your enterprise, one command away.';

export const FALLBACK =
  'I can help with finance, production, sales, procurement, HR and more. Try asking about this month’s summary.';

export const QUICK_ACTIONS = [
  { label: 'This month’s summary', query: 'This month’s summary' },
  { label: 'Why did profit drop?', query: 'Why did profit drop?' },
  { label: 'Chase overdue invoices', query: 'Chase overdue invoices' },
  { label: 'What’s on today’s schedule?', query: 'What’s on today’s schedule?' },
  { label: 'Show all agents', query: 'Show all agents' },
];

export type MultiFinding = {
  agent: string;
  accent: string;
  text: string;
  sources: string[];
};

export const MULTI = {
  title: 'Why operating profit fell ₹33 L',
  period: 'Cross-agent analysis · 4 agents · November 2026',
  agents: [
    { id: 'finance', name: 'Finance', accent: '#DC2626', task: 'Quantifying the gap' },
    { id: 'operations', name: 'Operations', accent: '#B91C1C', task: 'Downtime and OEE' },
    { id: 'procurement', name: 'Procurement', accent: '#991B1B', task: 'Input costs' },
    { id: 'analytics', name: 'Analytics', accent: '#7C3AED', task: 'Attribution' },
  ] as const,
  kpis: [
    { label: 'Revenue effect', value: '−₹52.0 L', num: 52, fmt: 'l', delta: 'timing + volume', dir: 'down', good: false, tag: 'Verified' },
    { label: 'Cost effect', value: '+₹19.0 L', num: 19, fmt: 'l', delta: 'lower volume', dir: 'up', good: true, tag: 'Verified' },
    { label: 'Net profit change', value: '−₹33.0 L', num: 33, fmt: 'l', delta: 'Oct → Nov', dir: 'down', good: false, tag: 'Verified' },
    { label: 'Cash at risk', value: '₹1.46 Cr', num: 1.46, fmt: 'cr', delta: 'overdue', dir: 'up', good: false, tag: 'Verified' },
  ] as Kpi[],
  findings: [
    {
      agent: 'Operations',
      accent: '#B91C1C',
      text: 'CNC Line 2 spindle failure on 18 November cost 41 hours of downtime and pushed ₹38 L of Aurex Motors billing into December. OEE is 71% against an 80% target.',
      sources: ['WO-4471', 'MNT-2026-11'],
    },
    {
      agent: 'Sales',
      accent: '#9333EA',
      text: 'An automation project milestone slipped, deferring ₹14 L of revenue. With the Line 2 downtime, that is the full ₹52 L revenue gap.',
      sources: ['PRJ-2026-04', 'SO-2026-118'],
    },
    {
      agent: 'Procurement',
      accent: '#991B1B',
      text: 'Alloy steel is up 6.2% and scrap ran at 4.1% against a 2.8% target, so unit economics worsened even as total cost fell. A duplicate payment of ₹48,000 was held before release.',
      sources: ['PO-2026-2291', 'AP-2026-4471'],
    },
  ] as MultiFinding[],
  note: 'Finance confirms ₹1.46 Cr of the cash pressure is timing, not loss — it sits in overdue receivables.',
  sources: ['WO-4471', 'PRJ-2026-04', 'PO-2026-2291', 'GL-2026-11'],
  spoken:
    'Four agents looked at this. Operations found the spindle failure: forty one hours of downtime and thirty eight lakh deferred. Sales found a fourteen lakh milestone slip, so the revenue gap is fifty two. Procurement found steel up six point two percent and a duplicate payment of forty eight thousand, which we held. Finance confirms one point four six crore is timing, not loss. Shall I act on any of these?',
  signoff: 'Agents standing down.',
};

export const APPROVAL = {
  title: 'Overdue receivables follow-up',
  spoken:
    'Seven invoices, one point four six crore overdue. I drafted a follow-up to Aurex Motors for forty six point two lakh, thirty eight days past due. Nothing is sent without your approval.',
  note: 'Nothing is sent without your approval.',
  success: 'Sent after your approval.',
  rejected: 'Draft discarded. No email was sent.',
  edited: 'Draft updated. Ready for approval.',
};

export const SEED_ACTIVITY = [
  { agent: 'Operations', text: 'logged 41 h of Line 2 downtime', accent: '#B91C1C' },
  { agent: 'Finance', text: 'flagged ₹1.46 Cr overdue receivables', accent: '#DC2626' },
  { agent: 'Expense', text: 'held a ₹48,000 duplicate payment', accent: '#E11D48' },
  { agent: 'Procurement', text: 'recorded steel at ₹198.5/kg, +6.2%', accent: '#991B1B' },
  { agent: 'Calendar', text: 'prepared 5 events for today', accent: '#A21CAF' },
  { agent: 'Email', text: 'triaged 14 messages', accent: '#F43F5E' },
  { agent: 'Automation', text: 'completed bank reconciliation at 06:00', accent: '#111827' },
  { agent: 'Risk & Compliance', text: 'flagged the Line 3 guard interlock', accent: '#EF4444' },
];
