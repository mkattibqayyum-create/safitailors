import { useState } from 'react';
import { Calendar, CheckCircle2, Printer, Smartphone, Wallet } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { computeKarigarSummary, formatPKR } from '../../utils/tailorMath';

export function KarigarPayrollModule() {
  const { karigars, orders, addKarigarAdvance, markKarigarPaid, updateOrderStage } = useAtelier();
  const [kioskMode, setKioskMode] = useState(false);
  const [selectedKarigarId, setSelectedKarigarId] = useState(karigars[0]?.id || '');
  const [advanceAmount, setAdvanceAmount] = useState('500');
  const [slipNotice, setSlipNotice] = useState('');

  const activeKarigar = karigars.find((k) => k.id === selectedKarigarId) || karigars[0];
  const assignedOrders = activeKarigar
    ? orders.filter((o) => o.karigarId === activeKarigar.id && o.status !== 'Pending Approval')
    : [];

  const handleAdvance = (karigarId: string) => {
    const val = Number(advanceAmount) || 0;
    if (val <= 0) return;
    addKarigarAdvance(karigarId, val);
    setSlipNotice(`Saturday advance slip of ${formatPKR(val)} logged for ${karigarId}.`);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* 1st-of-the-month automated payout reminder + Kiosk toggle */}
      <div className="rounded-[16px] border border-[#DAC0C2] bg-[#FFF0F1] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-[#4E051A] shrink-0" />
          <div>
            <div className="text-[13px] font-bold text-[#4E051A]">
              Monthly Payout Reminder · 1st of Every Month
            </div>
            <div className="text-[12px] text-[#544244]">
              Piece-rate formula: Base Stitching + Fancy Gala + Piping + Design Add-ons − Saturday Advance.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setKioskMode((v) => !v)}
          className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-[12px] font-bold uppercase tracking-wider cursor-pointer whitespace-nowrap ${
            kioskMode
              ? 'bg-[#4E051A] text-white'
              : 'border border-[#4E051A] bg-white text-[#4E051A] hover:bg-[#FBEAEB]'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          {kioskMode ? 'Exit Kiosk View' : 'Karigar Kiosk View'}
        </button>
      </div>

      {slipNotice && (
        <div className="rounded-[10px] border border-[#DAC0C2] bg-white px-4 py-2.5 flex items-center justify-between text-[13px] text-[#004425]">
          <span className="font-bold">{slipNotice}</span>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 text-[#4E051A] font-bold hover:underline cursor-pointer no-print"
          >
            <Printer className="w-3.5 h-3.5" /> Print Slip
          </button>
        </div>
      )}

      {kioskMode ? (
        /* Dedicated Mobile Kiosk View for Craftsmen */
        <div className="rounded-[16px] border border-[#DAC0C2] bg-white p-6 flex flex-col gap-5 max-w-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#7D571B]">
                Craftsman Mobile Kiosk
              </div>
              <h2 className="font-headline text-[22px] text-[#22191A]">
                {activeKarigar?.name}
              </h2>
            </div>
            <select
              value={selectedKarigarId}
              onChange={(e) => setSelectedKarigarId(e.target.value)}
              className="rounded-[10px] border border-[#DAC0C2] px-3 py-2 text-[13px] bg-white"
            >
              {karigars.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-3">
            {assignedOrders.map((ord) => {
              const isDone = ['Pressing/QC', 'Ready', 'Delivered'].includes(ord.status);
              return (
                <div
                  key={ord.id}
                  className="rounded-[12px] border border-[#DAC0C2] bg-[#FFF8F7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-mono text-[12px] font-bold text-[#7D571B]">
                      {ord.id} · Due {ord.dueDate}
                    </div>
                    <div className="text-[15px] font-bold text-[#22191A]">
                      {ord.garmentType} ({ord.fabricColor})
                    </div>
                    <div className="text-[12px] text-[#544244] font-mono tabular-nums">
                      Piece Payout: {formatPKR(ord.karigarPayoutAmount)} · Stage: {ord.status}
                    </div>
                  </div>
                  {isDone ? (
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#004425]">
                      <CheckCircle2 className="w-4 h-4" /> Completed
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => updateOrderStage(ord.id, 'Pressing/QC')}
                      className="rounded-full bg-[#4E051A] text-white px-5 py-2.5 text-[12px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] cursor-pointer"
                    >
                      Mark Stitching Done
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Admin Payroll Ledger */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {karigars.map((k) => {
            const summary = computeKarigarSummary(k.id, orders, k.advanceTaken);
            return (
              <div
                key={k.id}
                className="rounded-[16px] border border-[#DAC0C2] bg-white p-5 flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-[11px] text-[#7D571B]">{k.id}</div>
                    <h3 className="font-headline text-[19px] text-[#22191A]">{k.name}</h3>
                    <div className="text-[12px] text-[#544244]">{k.specialty}</div>
                  </div>
                  <Wallet className="w-5 h-5 text-[#4E051A] shrink-0" />
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-[13px] pt-2 border-t border-[#F5E4E5]">
                  <div>
                    <div className="text-[11px] text-[#544244]">Assigned Suits</div>
                    <div className="font-mono font-bold tabular-nums">{summary.assignedCount}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#544244]">Completed</div>
                    <div className="font-mono font-bold tabular-nums">{summary.completedCount}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#544244]">Unpaid Earned</div>
                    <div className="font-mono font-bold tabular-nums">{formatPKR(summary.unpaidEarned)}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#544244]">Saturday Advance</div>
                    <div className="font-mono font-bold text-[#BA1A1A] tabular-nums">
                      -{formatPKR(summary.advanceTaken)}
                    </div>
                  </div>
                </div>

                <div className="rounded-[10px] bg-[#FFF0F1] px-3.5 py-2.5 flex items-center justify-between">
                  <span className="text-[12px] font-bold text-[#544244]">Net Payable</span>
                  <span className="font-mono text-[17px] font-bold text-[#4E051A] tabular-nums">
                    {formatPKR(summary.netPayable)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={advanceAmount}
                    onChange={(e) => setAdvanceAmount(e.target.value)}
                    aria-label={`Advance amount for ${k.name}`}
                    className="w-24 rounded-[8px] border border-[#DAC0C2] px-2.5 py-1.5 font-mono text-[13px] tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => handleAdvance(k.id)}
                    className="flex-1 rounded-full border border-[#4E051A] text-[#4E051A] py-1.5 text-[12px] font-bold hover:bg-[#FFF0F1] cursor-pointer"
                  >
                    Log Advance
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => markKarigarPaid(k.id)}
                  className="w-full rounded-full bg-[#4E051A] text-white py-2.5 text-[12px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] cursor-pointer"
                >
                  Mark as Paid
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
