export type Fmt = 'cr' | 'l' | 'pct' | 'num' | 'kg' | 'hrs' | 'min' | 'inr' | 'x';

export type Series = {
  name: string;
  color?: string;
  data: number[];
  dashed?: boolean;
};

export type Target = { value: number; label: string };

export type ChartSpec =
  | {
      kind: 'line';
      title: string;
      period: string;
      xLabels: string[];
      yLabel: string;
      xLabel?: string;
      fmt: Fmt;
      series: Series[];
      target?: Target;
      yMin?: number;
      yMax?: number;
    }
  | {
      kind: 'bar';
      title: string;
      period: string;
      xLabels: string[];
      yLabel: string;
      fmt: Fmt;
      data: number[];
      color?: string;
      target?: Target;
      yMax?: number;
    }
  | {
      kind: 'grouped';
      title: string;
      period: string;
      xLabels: string[];
      yLabel: string;
      fmt: Fmt;
      series: Series[];
    }
  | {
      kind: 'waterfall';
      title: string;
      period: string;
      yLabel: string;
      fmt: Fmt;
      items: { label: string; value: number; kind: 'total' | 'up' | 'down' }[];
    };

export type Column = { key: string; label: string; align?: 'left' | 'right'; fmt?: Fmt };

export type Row = Record<string, string | number>;

export type TableSpec = {
  title: string;
  columns: Column[];
  rows: Row[];
  statusKey?: string;
};

export type Kpi = {
  label: string;
  value: string;
  num?: number;
  fmt?: Fmt;
  delta?: string;
  dir?: 'up' | 'down' | 'flat';
  good?: boolean;
  tag?: 'Verified' | 'AI estimate';
};

export type AgentStatus = 'Active' | 'Idle' | 'Working' | 'Awaiting approval';

export type AgentId =
  | 'finance'
  | 'expense'
  | 'accounting'
  | 'email'
  | 'communication'
  | 'calendar'
  | 'sales'
  | 'crm'
  | 'marketing'
  | 'operations'
  | 'hr'
  | 'procurement'
  | 'analytics'
  | 'research'
  | 'strategy'
  | 'document'
  | 'risk'
  | 'automation';

export type AgentConfig = {
  id: AgentId;
  n: number;
  name: string;
  role: string;
  accent: string;
  mode: 'full' | 'compact';
  status: AgentStatus;
  task: string;
  reportTitle: string;
  period: string;
  kpis: Kpi[];
  chart?: ChartSpec;
  secondary?: ChartSpec;
  table?: TableSpec;
  findings: string[];
  sources: string[];
  greeting: string;
  summary: string;
  signoff: string;
  activity: string;
  triggers: string[];
};

export type ActivityEntry = {
  id: string;
  time: string;
  agent: string;
  text: string;
  accent?: string;
};

export type VoiceApi = {
  speak: (text: string, opts?: { rate?: number; pitch?: number }) => Promise<void>;
  cancel: () => void;
  speaking: boolean;
  muted: boolean;
  setMuted: (m: boolean) => void;
  supported: boolean;
};
