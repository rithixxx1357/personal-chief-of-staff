export const MONTHS = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

/** ₹ crore — subtracts correctly: revenue − cost = profit in every month. */
export const REVENUE_CR = [4.61, 4.88, 5.02, 5.19, 5.34, 4.82];
export const COST_CR = [4.02, 4.19, 4.28, 4.37, 4.43, 4.24];
export const PROFIT_CR = [0.59, 0.69, 0.74, 0.82, 0.91, 0.58];
export const CASH_CR = [1.62, 1.8, 2.02, 2.28, 2.53, 2.31];

export const OEE_TREND = [76, 78, 79, 77, 74, 71];
export const SCRAP_TREND = [3.1, 3.0, 3.4, 3.6, 3.2, 4.1];
export const STEEL_PRICE = [168.0, 171.2, 175.4, 180.6, 186.9, 198.5];
export const WIN_RATE = [38, 41, 36, 44, 47, 43];
export const ENQUIRIES = [164, 178, 191, 205, 224, 218];
export const DEMAND_INDEX = [100, 102.4, 104.1, 106.8, 108.2, 107.2];

/** Overdue receivables by age — sums to ₹146.0 L across the 7 invoices. */
export const AGING = {
  labels: ['1–10 d', '11–20 d', '21–30 d', '31–40 d'],
  data: [13.5, 30.0, 24.8, 77.7],
};

/** ₹ crore — sums to 4.24, the reported total cost. */
export const COST_CATEGORIES = [
  { label: 'Material', value: 2.18 },
  { label: 'Direct labour', value: 0.62 },
  { label: 'Power', value: 0.31 },
  { label: 'Consumables', value: 0.24 },
  { label: 'Subcontract', value: 0.29 },
  { label: 'Overheads', value: 0.38 },
  { label: 'Logistics', value: 0.22 },
];

/** ₹ crore — budget basis, ₹4.17 Cr total vs ₹4.24 Cr actual. */
export const COST_BUDGET = [
  { label: 'Material', value: 2.08 },
  { label: 'Direct labour', value: 0.66 },
  { label: 'Power', value: 0.3 },
  { label: 'Consumables', value: 0.24 },
  { label: 'Subcontract', value: 0.28 },
  { label: 'Overheads', value: 0.4 },
  { label: 'Logistics', value: 0.21 },
];

/** OEE % by line — simple average is exactly 71, matching the headline. */
export const OEE_LINES = [
  { label: 'Line 1', value: 78 },
  { label: 'Line 2', value: 54 },
  { label: 'Line 3', value: 74 },
  { label: 'Assembly', value: 76 },
  { label: 'Automation', value: 73 },
];

/** Hours, sums to 63 h of recorded downtime. */
export const DOWNTIME_CAUSES = [
  { label: 'Spindle failure', value: 41 },
  { label: 'Tool change', value: 9 },
  { label: 'Material wait', value: 6 },
  { label: 'Changeover', value: 4 },
  { label: 'Other', value: 3 },
];

export const SALES_FUNNEL = {
  labels: ['Identified', 'Quoted', 'Shortlisted', 'Negotiation', 'Won'],
  data: [18, 11, 6, 3, 2],
};

export const ATTENDANCE_BY_DEPT = [
  { label: 'Machining', value: 96.1 },
  { label: 'Assembly', value: 92.4 },
  { label: 'Quality', value: 94.8 },
  { label: 'Support', value: 93.2 },
];

export const CHANNEL_SPLIT = {
  labels: ['Email', 'WhatsApp', 'Phone', 'Portal'],
  data: [46, 31, 18, 5],
};

export const CONFIDENCE_BY_FIELD = [
  { label: 'Invoice no.', value: 99.1 },
  { label: 'Date', value: 98.2 },
  { label: 'Vendor', value: 97.4 },
  { label: 'PO ref', value: 94.6 },
  { label: 'GSTIN', value: 92.8 },
];

export const RISK_SPLIT = {
  labels: ['High', 'Medium', 'Low'],
  data: [3, 4, 2],
};
