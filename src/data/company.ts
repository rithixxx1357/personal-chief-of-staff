export const COMPANY = {
  name: 'Meridian Precision Engineering Pvt. Ltd.',
  short: 'Meridian',
  plant: 'Ambattur Industrial Estate, Chennai',
  employees: 138,
  month: 'November 2026',
  monthShort: 'Nov 2026',
  prevMonth: 'October 2026',
  currency: 'INR',
};

export const METRICS = {
  revenueCr: 4.82,
  revenuePrevCr: 5.34,
  revenueDeltaPct: -9.7,
  costCr: 4.24,
  costPrevCr: 4.43,
  profitL: 58.0,
  profitPrevL: 91.0,
  profitDeltaPct: -36.3,
  margin: 12.0,
  marginPrev: 17.0,
  cashCr: 2.31,
  payablesWeekL: 78.5,
  overdueCr: 1.46,
  dso: 58,
  dsoTarget: 45,
  oee: 71,
  oeeTarget: 80,
  scrap: 4.1,
  scrapTarget: 2.8,
  overtimeL: 9.4,
  payrollCr: 1.12,
  rfqCount: 11,
  rfqValueCr: 6.9,
  employees: 138,
};

export type Invoice = {
  customer: string;
  amountL: number;
  days: number;
  id: string;
  status: 'Escalate' | 'Overdue' | 'Reminder';
};

const rawInvoices: Omit<Invoice, 'status'>[] = [
  { customer: 'Aurex Motors', amountL: 46.2, days: 38, id: 'INV-2026-1187' },
  { customer: 'Kavin Hydraulics', amountL: 31.5, days: 27, id: 'INV-2026-1204' },
  { customer: 'Nila Power Systems', amountL: 24.8, days: 19, id: 'INV-2026-1218' },
  { customer: 'Tessor Pumps', amountL: 17.6, days: 15, id: 'INV-2026-1226' },
  { customer: 'Orbis Auto Components', amountL: 12.4, days: 12, id: 'INV-2026-1231' },
  { customer: 'Helix Gearworks', amountL: 9.3, days: 9, id: 'INV-2026-1237' },
  { customer: 'Zenith Castings', amountL: 4.2, days: 6, id: 'INV-2026-1241' },
];

export const INVOICES: Invoice[] = rawInvoices.map((i) => ({
  ...i,
  status: i.days >= 30 ? 'Escalate' : i.days >= 15 ? 'Overdue' : 'Reminder',
}));

export const INVOICE_ROWS = INVOICES.map((i) => ({
  customer: i.customer,
  id: i.id,
  amount: i.amountL,
  days: i.days,
  status: i.status,
}));

export const SCHEDULE = [
  { time: '09:15', item: 'Daily standup', note: 'Plant floor · 15 min', owner: 'All leads', status: 'Done' },
  { time: '11:00', item: 'Supplier review', note: 'Southern Alloy Traders · 45 min', owner: 'Procurement', status: 'Next' },
  { time: '14:30', item: 'Production review', note: 'Line 2 recovery plan · 60 min', owner: 'Operations', status: 'Scheduled' },
  { time: '16:00', item: 'Payroll approval', note: '₹1.12 Cr due 30 Nov · 20 min', owner: 'Finance', status: 'Scheduled' },
  { time: '18:00', item: 'Dispatch', note: 'Aurex Motors batch 3 · 30 min', owner: 'Logistics', status: 'Scheduled' },
];

export const COMPLIANCE = [
  { item: 'ISO 9001 surveillance audit', due: '12 Dec 2026', days: 17, owner: 'Quality', status: 'Scheduled' },
  { item: 'GSTR-3B filing', due: '20 Dec 2026', days: 25, owner: 'Finance', status: 'Pending' },
  { item: 'Factory safety inspection', due: '1 item open', days: 3, owner: 'EHS', status: 'Action needed' },
  { item: 'PF remittance', due: '15 Dec 2026', days: 20, owner: 'HR', status: 'Scheduled' },
];

export const APPROVAL_DRAFT = {
  to: 'accounts@aurexmotors.in',
  cc: 's.rmesh@aurexmotors.in',
  subject: 'Payment status · INV-2026-1187 · ₹46.2 L · 38 days past due',
  body: `Dear Mr. Ramesh,

Our records show invoice INV-2026-1187 for ₹46.2 lakh, raised on 17 October 2026 against PO-2026-0871, is now 38 days past due.

Could you confirm the payment status and the expected release date? If any line item is under dispute, we can share the dispatch note, inspection report and material certificates the same day.

We value the Aurex Motors relationship and would like to keep your account on standard 45-day terms.

Regards,
Accounts Receivable
Meridian Precision Engineering Pvt. Ltd.
Ambattur Industrial Estate, Chennai 600058`,
};
