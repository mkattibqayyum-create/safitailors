import { useState, type FormEvent } from 'react';
import { Receipt } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import type { ExpenseCategory } from '../../types/tailor';
import { formatPKR } from '../../utils/tailorMath';

export function ExpensesModule() {
  const { expenses, addExpense } = useAtelier();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Utilities');
  const [amount, setAmount] = useState('');
  const [referenceNote, setReferenceNote] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const numAmt = Number(amount) || 0;
    if (!title.trim() || numAmt <= 0) return;
    addExpense({
      title: title.trim(),
      category,
      amount: numAmt,
      referenceNote: referenceNote.trim() || 'Logged by workshop admin',
      date,
    });
    setTitle('');
    setAmount('');
    setReferenceNote('');
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-[16px] border border-[#DAC0C2] bg-white p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Receipt className="w-6 h-6 text-[#4E051A]" />
          <div>
            <div className="text-[12px] font-bold uppercase tracking-wider text-[#544244]">
              Total Logged Overhead
            </div>
            <div className="font-headline text-[26px] text-[#22191A] tabular-nums">
              {formatPKR(totalExpenses)}
            </div>
          </div>
        </div>
        <span className="text-[13px] text-[#544244] tabular-nums">
          {expenses.length} entries recorded
        </span>
      </div>

      {/* Add Expense Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-[16px] border border-[#DAC0C2] bg-[#FFF0F1] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
      >
        <label className="flex flex-col gap-1 lg:col-span-2">
          <span className="text-[11px] font-bold text-[#544244]">Expense Title *</span>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. LESCO Electricity Bill or Daily Tea"
            className="rounded-[8px] border border-[#DAC0C2] bg-white px-3 py-2 text-[13px]"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#544244]">Category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
            className="rounded-[8px] border border-[#DAC0C2] bg-white px-3 py-2 text-[13px]"
          >
            {['Utilities', 'Refreshments', 'Repairs', 'Rent', 'Supplies', 'Misc'].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#544244]">Amount (PKR) *</span>
          <input
            required
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="1500"
            className="rounded-[8px] border border-[#DAC0C2] bg-white px-3 py-2 text-[13px] font-mono tabular-nums"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[#544244]">Date</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-[8px] border border-[#DAC0C2] bg-white px-3 py-2 text-[13px] font-mono"
          />
        </label>
        <label className="flex flex-col gap-1 sm:col-span-2 lg:col-span-4">
          <span className="text-[11px] font-bold text-[#544244]">
            Contextual Reference Note (LESCO ref #, cup count, receipt #)
          </span>
          <input
            value={referenceNote}
            onChange={(e) => setReferenceNote(e.target.value)}
            placeholder="e.g. LESCO Ref #14-11214-8820312"
            className="rounded-[8px] border border-[#DAC0C2] bg-white px-3 py-2 text-[13px]"
          />
        </label>
        <button
          type="submit"
          className="rounded-full bg-[#4E051A] text-white px-5 py-2.5 text-[12px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] cursor-pointer"
        >
          Log Expense
        </button>
      </form>

      {/* Ledger Table */}
      <div className="rounded-[16px] border border-[#DAC0C2] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#FFF8F7] border-b border-[#DAC0C2] text-[11px] uppercase tracking-wider text-[#544244]">
                <th className="py-3 px-5">Date</th>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Reference Note</th>
                <th className="py-3 px-5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5E4E5]">
              {expenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-[#FFF8F7]">
                  <td className="py-3 px-5 font-mono text-[12px] whitespace-nowrap">{exp.date}</td>
                  <td className="py-3 px-4 font-bold text-[#22191A]">{exp.title}</td>
                  <td className="py-3 px-4 text-[#7D571B]">{exp.category}</td>
                  <td className="py-3 px-4 text-[#544244] text-[12px]">{exp.referenceNote}</td>
                  <td className="py-3 px-5 text-right font-mono font-bold tabular-nums text-[#4E051A]">
                    {formatPKR(exp.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
