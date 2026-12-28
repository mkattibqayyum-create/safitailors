import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateOrderTotals,
  calculateKarigarPieceEarnings,
  computeKarigarSummary,
  getLowStockItems,
  calculateFinancialSummary,
  findTrackingOrder,
  generateNextOrderId,
  buildCsvContent,
  getInitials,
} from './tailorMath';
import type { ExpenseRecord, InventoryRecord, OrderRecord } from '../types/tailor';

function makeOrder(overrides: Partial<OrderRecord>): OrderRecord {
  return {
    id: 'ST-1001',
    customerId: 'CUST-1',
    customerName: 'Bilal Ahmed',
    customerPhone: '03001234567',
    garmentType: 'Shalwar Qameez',
    status: 'Ready',
    source: 'instore',
    fabricOrigin: 'in-person',
    measurementMode: 'dukaan',
    addOns: [],
    fabricColor: 'Ivory',
    fabricMeters: 4.5,
    fabricRack: 'Rack A-1',
    dueDate: '2026-12-30',
    isUrgent: false,
    basePrice: 2500,
    addOnsTotal: 0,
    discount: 0,
    totalCost: 2500,
    amountPaid: 1000,
    karigarId: 'K-1',
    karigarPaid: false,
    karigarPayoutAmount: 900,
    createdAt: '2026-12-20T10:00:00Z',
    updatedAt: '2026-12-25T10:00:00Z',
    ...overrides,
  };
}

test('calculateOrderTotals computes gross, capped discount, total, and balance', () => {
  const res = calculateOrderTotals({
    basePrice: 2500,
    addOns: [{ price: 400 }, { price: 600 }],
    discount: 500,
    amountPaid: 1200,
  });
  assert.equal(res.addOnsTotal, 1000);
  assert.equal(res.totalCost, 3000);
  assert.equal(res.remainingBalance, 1800);

  const overDiscount = calculateOrderTotals({
    basePrice: 1000,
    addOns: [],
    discount: 5000,
    amountPaid: 200,
  });
  assert.equal(overDiscount.totalCost, 0);
  assert.equal(overDiscount.remainingBalance, 0);
});

test('calculateKarigarPieceEarnings adds base rate and piece add-ons', () => {
  const payout = calculateKarigarPieceEarnings({
    baseStitchingRate: 900,
    addOns: [{ karigarPayout: 200 }, { karigarPayout: 150 }],
  });
  assert.equal(payout, 1250);
});

test('computeKarigarSummary tracks unpaid earnings net of Saturday advance', () => {
  const orders = [
    makeOrder({ id: 'ST-1', status: 'Ready', karigarPayoutAmount: 1200, karigarPaid: false }),
    makeOrder({ id: 'ST-2', status: 'Delivered', karigarPayoutAmount: 1000, karigarPaid: true }),
    makeOrder({ id: 'ST-3', status: 'Stitching', karigarPayoutAmount: 900, karigarPaid: false }),
  ];
  const summary = computeKarigarSummary('K-1', orders, 500);
  assert.equal(summary.assignedCount, 3);
  assert.equal(summary.completedCount, 2);
  assert.equal(summary.totalEarned, 2200);
  assert.equal(summary.paidOut, 1000);
  assert.equal(summary.unpaidEarned, 1200);
  assert.equal(summary.netPayable, 700);
});

test('getLowStockItems flags items at or below reorder threshold', () => {
  const items: InventoryRecord[] = [
    { id: '1', name: 'Silk Thread', sku: 'T-1', unit: 'cones', quantity: 5, reorderThreshold: 10, unitCost: 120, updatedAt: '' },
    { id: '2', name: 'Horn Buttons', sku: 'B-1', unit: 'packs', quantity: 10, reorderThreshold: 10, unitCost: 250, updatedAt: '' },
    { id: '3', name: 'Bukram', sku: 'K-1', unit: 'meters', quantity: 30, reorderThreshold: 10, unitCost: 180, updatedAt: '' },
  ];
  const low = getLowStockItems(items);
  assert.equal(low.length, 2);
  assert.deepEqual(low.map((i) => i.id), ['1', '2']);
});

test('calculateFinancialSummary separates realized vs invoiced and excludes pending approvals', () => {
  const orders = [
    makeOrder({ id: 'ST-1', garmentType: 'Shalwar Qameez', totalCost: 3000, amountPaid: 2000, karigarPayoutAmount: 900 }),
    makeOrder({ id: 'ST-2', garmentType: 'Waistcoat', totalCost: 5000, amountPaid: 5000, karigarPayoutAmount: 1800 }),
    makeOrder({ id: 'ST-3', status: 'Pending Approval', totalCost: 4000, amountPaid: 0, karigarPayoutAmount: 1200 }),
  ];
  const expenses: ExpenseRecord[] = [
    { id: 'E-1', title: 'LESCO Bill', category: 'Utilities', amount: 1500, referenceNote: 'REF-99', date: '2026-12-20' },
  ];
  const fin = calculateFinancialSummary(orders, expenses);
  assert.equal(fin.invoicedRevenue, 8000);
  assert.equal(fin.realizedRevenue, 7000);
  assert.equal(fin.pendingReceivables, 1000);
  assert.equal(fin.totalKarigarCost, 2700);
  assert.equal(fin.totalExpenses, 1500);
  assert.equal(fin.grossProfit, 5300);
  assert.equal(fin.netProfit, 2800);
  assert.equal(fin.byGarment.length, 2);
});

test('findTrackingOrder resolves by Order ID or phone number', () => {
  const orders = [
    makeOrder({ id: 'ST-1042', customerPhone: '+92 324-5947075' }),
  ];
  assert.equal(findTrackingOrder(orders, 'st-1042')?.id, 'ST-1042');
  assert.equal(findTrackingOrder(orders, '03245947075')?.id, 'ST-1042');
  assert.equal(findTrackingOrder(orders, 'ST-9999'), undefined);
});

test('generateNextOrderId increments highest numeric suffix', () => {
  const orders = [makeOrder({ id: 'ST-1005' }), makeOrder({ id: 'ST-1012' })];
  assert.equal(generateNextOrderId(orders), 'ST-1013');
});

test('buildCsvContent escapes commas and quotes properly', () => {
  const csv = buildCsvContent(['Name', 'Note'], [['Ali, Khan', 'Size "L"']]);
  assert.equal(csv, 'Name,Note\n"Ali, Khan","Size ""L"""');
});

test('getInitials returns 2-letter uppercase initials', () => {
  assert.equal(getInitials('Muhammad Katib'), 'MK');
  assert.equal(getInitials('Zain'), 'ZA');
});
