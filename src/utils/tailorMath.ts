import type {
  ExpenseRecord,
  InventoryRecord,
  OrderItemAddOn,
  OrderRecord,
  OrderStage,
  RateItem,
} from '../types/tailor';

export const PIPELINE_STAGES: OrderStage[] = [
  'Pending Approval',
  'Received',
  'Cutting',
  'Stitching',
  'Pressing/QC',
  'Ready',
  'Delivered',
];

export const TRACKING_STAGES: OrderStage[] = [
  'Received',
  'Cutting',
  'Stitching',
  'Pressing/QC',
  'Ready',
  'Delivered',
];

export function calculateOrderTotals(input: {
  basePrice: number;
  addOns: Pick<OrderItemAddOn, 'price'>[];
  discount: number;
  amountPaid: number;
}) {
  const safeBase = Math.max(0, Number(input.basePrice) || 0);
  const addOnsTotal = input.addOns.reduce(
    (sum, item) => sum + Math.max(0, Number(item.price) || 0),
    0
  );
  const gross = safeBase + addOnsTotal;
  const safeDiscount = Math.min(gross, Math.max(0, Number(input.discount) || 0));
  const totalCost = Math.max(0, gross - safeDiscount);
  const safePaid = Math.max(0, Number(input.amountPaid) || 0);
  const remainingBalance = Math.max(0, totalCost - safePaid);
  return {
    basePrice: safeBase,
    addOnsTotal,
    discount: safeDiscount,
    totalCost,
    amountPaid: safePaid,
    remainingBalance,
  };
}

export function calculateKarigarPieceEarnings(input: {
  baseStitchingRate: number;
  addOns: Pick<OrderItemAddOn, 'karigarPayout'>[];
}) {
  const base = Math.max(0, Number(input.baseStitchingRate) || 0);
  const extras = input.addOns.reduce(
    (sum, a) => sum + Math.max(0, Number(a.karigarPayout) || 0),
    0
  );
  return base + extras;
}

export function computeKarigarSummary(
  karigarId: string,
  orders: OrderRecord[],
  advanceTaken: number
) {
  const assigned = orders.filter(
    (o) => o.karigarId === karigarId && o.status !== 'Pending Approval'
  );
  const completed = assigned.filter((o) =>
    ['Pressing/QC', 'Ready', 'Delivered'].includes(o.status)
  );
  const totalEarned = completed.reduce((sum, o) => sum + o.karigarPayoutAmount, 0);
  const paidOut = completed
    .filter((o) => o.karigarPaid)
    .reduce((sum, o) => sum + o.karigarPayoutAmount, 0);
  const unpaidEarned = totalEarned - paidOut;
  const netPayable = Math.max(0, unpaidEarned - Math.max(0, advanceTaken));
  return {
    assignedCount: assigned.length,
    completedCount: completed.length,
    totalEarned,
    paidOut,
    unpaidEarned,
    advanceTaken: Math.max(0, advanceTaken),
    netPayable,
  };
}

export function getLowStockItems(items: InventoryRecord[]): InventoryRecord[] {
  return items.filter((item) => item.quantity <= item.reorderThreshold);
}

export function calculateFinancialSummary(
  orders: OrderRecord[],
  expenses: ExpenseRecord[]
) {
  const validOrders = orders.filter((o) => o.status !== 'Pending Approval');
  const invoicedRevenue = validOrders.reduce((sum, o) => sum + o.totalCost, 0);
  const realizedRevenue = validOrders.reduce((sum, o) => sum + o.amountPaid, 0);
  const pendingReceivables = Math.max(0, invoicedRevenue - realizedRevenue);
  const totalKarigarCost = validOrders.reduce(
    (sum, o) => sum + o.karigarPayoutAmount,
    0
  );
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const grossProfit = invoicedRevenue - totalKarigarCost;
  const netProfit = realizedRevenue - totalKarigarCost - totalExpenses;

  const byGarmentMap = new Map<
    string,
    { garmentType: string; count: number; invoiced: number; realized: number; labor: number; profit: number }
  >();
  for (const order of validOrders) {
    const prev = byGarmentMap.get(order.garmentType) ?? {
      garmentType: order.garmentType,
      count: 0,
      invoiced: 0,
      realized: 0,
      labor: 0,
      profit: 0,
    };
    prev.count += 1;
    prev.invoiced += order.totalCost;
    prev.realized += order.amountPaid;
    prev.labor += order.karigarPayoutAmount;
    prev.profit = prev.invoiced - prev.labor;
    byGarmentMap.set(order.garmentType, prev);
  }

  return {
    invoicedRevenue,
    realizedRevenue,
    pendingReceivables,
    totalKarigarCost,
    totalExpenses,
    grossProfit,
    netProfit,
    byGarment: Array.from(byGarmentMap.values()).sort((a, b) => b.profit - a.profit),
  };
}

function normalizePhoneTail(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '');
  if (digits.startsWith('92') && digits.length >= 12) return digits.slice(2);
  if (digits.startsWith('0') && digits.length >= 11) return digits.slice(1);
  return digits;
}

export function findTrackingOrder(
  orders: OrderRecord[],
  rawQuery: string
): OrderRecord | undefined {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return undefined;
  const queryPhone = normalizePhoneTail(q);
  return orders.find((o) => {
    if (o.id.toLowerCase() === q) return true;
    const orderPhone = normalizePhoneTail(o.customerPhone);
    return (
      queryPhone.length >= 7 &&
      (orderPhone.includes(queryPhone) || queryPhone.includes(orderPhone))
    );
  });
}

export function generateNextOrderId(existingOrders: OrderRecord[]): string {
  let maxNum = 1000;
  for (const order of existingOrders) {
    const match = order.id.match(/(\d+)$/);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `ST-${maxNum + 1}`;
}

export function getUrgencyMeta(dueDate: string, status: OrderStage): {
  label: string;
  isUrgent: boolean;
  daysRemaining: number;
} {
  if (status === 'Delivered' || status === 'Ready') {
    return { label: status, isUrgent: false, daysRemaining: 99 };
  }
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (Number.isNaN(diffDays)) {
    return { label: 'Scheduled', isUrgent: false, daysRemaining: 7 };
  }
  if (diffDays < 0) {
    return { label: `Overdue ${Math.abs(diffDays)}d`, isUrgent: true, daysRemaining: diffDays };
  }
  if (diffDays <= 2) {
    return { label: diffDays === 0 ? 'Due Today' : `Due in ${diffDays}d`, isUrgent: true, daysRemaining: diffDays };
  }
  return { label: `Due in ${diffDays}d`, isUrgent: false, daysRemaining: diffDays };
}

export function buildRatesContextText(rates: RateItem[]): string {
  const base = rates
    .filter((r) => r.type === 'base')
    .map((r) => `- ${r.name}: PKR ${r.price.toLocaleString()}`)
    .join('\n');
  const addons = rates
    .filter((r) => r.type === 'addon')
    .map((r) => `- ${r.name}: +PKR ${r.price.toLocaleString()}`)
    .join('\n');
  return `Base Stitching Rates:\n${base}\n\nStyling Add-Ons:\n${addons}`;
}

export function formatPKR(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-US')}`;
}

export function escapeCsvCell(value: string | number | boolean | undefined): string {
  const s = String(value ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function buildCsvContent(
  headers: string[],
  rows: (string | number | boolean | undefined)[][]
): string {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return [headerLine, ...bodyLines].join('\n');
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
