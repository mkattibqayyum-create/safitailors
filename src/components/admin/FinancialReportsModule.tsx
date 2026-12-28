import { useState, type FormEvent } from 'react';
import { Download, MessageCircle, Printer } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAtelier } from '../../context/AtelierContext';
import {
  buildCsvContent,
  calculateFinancialSummary,
  computeKarigarSummary,
  formatPKR,
} from '../../utils/tailorMath';

function downloadCsv(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function FinancialReportsModule() {
  const { orders, expenses, karigars, broadcasts, createBroadcast, customers } = useAtelier();
  const [bcTitle, setBcTitle] = useState('');
  const [bcMessage, setBcMessage] = useState('');
  const [bcNotice, setBcNotice] = useState('');

  const fin = calculateFinancialSummary(orders, expenses);

  const exportProfitLossCsv = () => {
    const csv = buildCsvContent(
      ['Metric', 'Amount (PKR)'],
      [
        ['Invoiced Revenue', fin.invoicedRevenue],
        ['Realized Cash Revenue', fin.realizedRevenue],
        ['Pending Receivables', fin.pendingReceivables],
        ['Karigar Piece-Rate Cost', fin.totalKarigarCost],
        ['Workshop Overhead Expenses', fin.totalExpenses],
        ['Gross Profit (Invoiced - Labor)', fin.grossProfit],
        ['Net Realized Profit', fin.netProfit],
      ]
    );
    downloadCsv('saifi-tailors-profit-loss.csv', csv);
  };

  const exportExpensesCsv = () => {
    const csv = buildCsvContent(
      ['Date', 'Title', 'Category', 'Amount (PKR)', 'Reference Note'],
      expenses.map((e) => [e.date, e.title, e.category, e.amount, e.referenceNote])
    );
    downloadCsv('saifi-tailors-expenses.csv', csv);
  };

  const exportKarigarCsv = () => {
    const csv = buildCsvContent(
      ['ID', 'Name', 'Specialty', 'Assigned Suits', 'Total Earned', 'Paid Out', 'Advance', 'Net Payable'],
      karigars.map((k) => {
        const s = computeKarigarSummary(k.id, orders, k.advanceTaken);
        return [k.id, k.name, k.specialty, s.assignedCount, s.totalEarned, s.paidOut, s.advanceTaken, s.netPayable];
      })
    );
    downloadCsv('saifi-tailors-karigar-payouts.csv', csv);
  };

  const handleBroadcast = (e: FormEvent) => {
    e.preventDefault();
    if (!bcTitle.trim() || !bcMessage.trim()) return;
    createBroadcast(bcTitle, bcMessage);
    setBcTitle('');
    setBcMessage('');
    setBcNotice(`Promotional WhatsApp broadcast queued for ${customers.length} customers.`);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Realized vs Invoiced KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[16px] border border-[#DAC0C2] bg-white p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#544244]">
            Invoiced Revenue
          </div>
          <div className="font-headline text-[24px] text-[#22191A] tabular-nums mt-1">
            {formatPKR(fin.invoicedRevenue)}
          </div>
          <div className="text-[12px] text-[#544244]">Total billed orders</div>
        </div>
        <div className="rounded-[16px] border border-[#DAC0C2] bg-white p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#004425]">
            Realized Cash Revenue
          </div>
          <div className="font-headline text-[24px] text-[#004425] tabular-nums mt-1">
            {formatPKR(fin.realizedRevenue)}
          </div>
          <div className="text-[12px] text-[#544244]">Actual hand-in cash</div>
        </div>
        <div className="rounded-[16px] border border-[#DAC0C2] bg-white p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#7D571B]">
            Pending Receivables
          </div>
          <div className="font-headline text-[24px] text-[#7D571B] tabular-nums mt-1">
            {formatPKR(fin.pendingReceivables)}
          </div>
          <div className="text-[12px] text-[#544244]">Awaiting pickup settlement</div>
        </div>
        <div className="rounded-[16px] border border-[#DAC0C2] bg-white p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#4E051A]">
            Net Realized Profit
          </div>
          <div className="font-headline text-[24px] text-[#4E051A] tabular-nums mt-1">
            {formatPKR(fin.netProfit)}
          </div>
          <div className="text-[12px] text-[#544244]">After labor &amp; expenses</div>
        </div>
      </div>

      {/* One-Click Exports */}
      <div className="rounded-[16px] border border-[#DAC0C2] bg-white p-5 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="text-[14px] font-bold text-[#22191A]">
          Executive One-Click Exports (Excel/CSV &amp; PDF Print)
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportProfitLossCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#4E051A] text-[#4E051A] px-4 py-2 text-[12px] font-bold hover:bg-[#FFF0F1] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> P&amp;L CSV
          </button>
          <button
            type="button"
            onClick={exportExpensesCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#4E051A] text-[#4E051A] px-4 py-2 text-[12px] font-bold hover:bg-[#FFF0F1] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Expenses CSV
          </button>
          <button
            type="button"
            onClick={exportKarigarCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#4E051A] text-[#4E051A] px-4 py-2 text-[12px] font-bold hover:bg-[#FFF0F1] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Karigar Payout CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#4E051A] text-white px-4 py-2 text-[12px] font-bold hover:bg-[#6B1D2F] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print PDF
          </button>
        </div>
      </div>

      {/* Garment Profitability Breakdown Chart & Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-[16px] border border-[#DAC0C2] bg-white p-5">
          <h2 className="font-headline text-[19px] text-[#22191A] mb-4">
            Garment Profitability Breakdown
          </h2>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fin.byGarment}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F5E4E5" />
                <XAxis dataKey="garmentType" tick={{ fontSize: 11, fill: '#544244' }} />
                <YAxis tick={{ fontSize: 11, fill: '#544244' }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #DAC0C2', fontSize: 12 }} />
                <Bar dataKey="invoiced" name="Invoiced" fill="#4E051A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="realized" name="Realized Cash" fill="#B88B4A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="profit" name="Gross Margin" fill="#004425" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[16px] border border-[#DAC0C2] bg-white p-5">
          <h3 className="font-headline text-[18px] text-[#22191A] mb-3">
            Margin by Suit Type
          </h3>
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[#DAC0C2] text-[11px] uppercase text-[#544244]">
                <th className="py-2">Garment</th>
                <th className="py-2 text-right">Qty</th>
                <th className="py-2 text-right">Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5E4E5]">
              {fin.byGarment.map((row) => (
                <tr key={row.garmentType}>
                  <td className="py-2.5 font-bold text-[#22191A]">{row.garmentType}</td>
                  <td className="py-2.5 text-right font-mono tabular-nums">{row.count}</td>
                  <td className="py-2.5 text-right font-mono font-bold text-[#004425] tabular-nums">
                    {formatPKR(row.profit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* WhatsApp Promotional Broadcast Marketing Tool (Module 3 Admin Side) */}
      <div className="rounded-[16px] border border-[#DAC0C2] bg-[#FFF0F1] p-6">
        <div className="flex items-center gap-2 mb-3">
          <MessageCircle className="w-5 h-5 text-[#004425]" />
          <h2 className="font-headline text-[19px] text-[#22191A]">
            WhatsApp Broadcast Marketing
          </h2>
        </div>
        <form onSubmit={handleBroadcast} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-[#544244]">Campaign Title</span>
            <input
              required
              value={bcTitle}
              onChange={(e) => setBcTitle(e.target.value)}
              placeholder="e.g. Eid Booking Slot Alert"
              className="rounded-[8px] border border-[#DAC0C2] bg-white px-3 py-2 text-[13px]"
            />
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="text-[11px] font-bold text-[#544244]">Broadcast Message</span>
            <div className="flex gap-2">
              <input
                required
                value={bcMessage}
                onChange={(e) => setBcMessage(e.target.value)}
                placeholder="Festive offer, booking cutoff date, or studio announcement..."
                className="flex-1 rounded-[8px] border border-[#DAC0C2] bg-white px-3 py-2 text-[13px]"
              />
              <button
                type="submit"
                className="rounded-full bg-[#004425] text-white px-5 py-2 text-[12px] font-bold uppercase tracking-wider hover:bg-[#002C16] whitespace-nowrap cursor-pointer"
              >
                Send Broadcast
              </button>
            </div>
          </label>
        </form>
        {bcNotice && (
          <p className="text-[12px] font-bold text-[#004425] mt-2">{bcNotice}</p>
        )}
        <div className="mt-4 flex flex-col gap-2">
          {broadcasts.map((bc) => (
            <div
              key={bc.id}
              className="rounded-[10px] border border-[#DAC0C2] bg-white px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px]"
            >
              <div>
                <span className="font-bold text-[#22191A]">{bc.title}:</span>{' '}
                <span className="text-[#544244]">{bc.message}</span>
              </div>
              <span className="font-mono text-[#7D571B] whitespace-nowrap">
                {bc.audienceCount} clients · {bc.sentAt}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
