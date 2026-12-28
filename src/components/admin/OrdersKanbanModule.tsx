import { useState, type DragEvent, type FormEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  Check,
  Printer,
  QrCode,
  Tag,
  X,
} from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import type { OrderRecord, OrderStage } from '../../types/tailor';
import { formatPKR, getUrgencyMeta, PIPELINE_STAGES } from '../../utils/tailorMath';

export function OrdersKanbanModule() {
  const {
    orders,
    karigars,
    updateOrderStage,
    updateOrderDetails,
    acceptOnlineOrder,
    rejectOnlineOrder,
  } = useAtelier();

  const [draggedOrderId, setDraggedOrderId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [scanInput, setScanInput] = useState('');
  const [scanFeedback, setScanFeedback] = useState('');

  const handleDragStart = (e: DragEvent, orderId: string) => {
    setDraggedOrderId(orderId);
    e.dataTransfer.setData('text/plain', orderId);
  };

  const handleDrop = (e: DragEvent, stage: OrderStage) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggedOrderId;
    if (id) {
      updateOrderStage(id, stage);
    }
    setDraggedOrderId(null);
  };

  const handleScanLookup = (e: FormEvent) => {
    e.preventDefault();
    const code = scanInput.trim().toUpperCase();
    const found = orders.find((o) => o.id.toUpperCase() === code);
    if (!found) {
      setScanFeedback(`No order matched barcode "${code}".`);
      return;
    }
    const idx = PIPELINE_STAGES.indexOf(found.status);
    if (idx >= 0 && idx < PIPELINE_STAGES.length - 1) {
      const nextStage = PIPELINE_STAGES[idx + 1];
      updateOrderStage(found.id, nextStage);
      setScanFeedback(`${found.id} scanned — advanced to ${nextStage}.`);
    } else {
      setScanFeedback(`${found.id} is already Delivered.`);
    }
    setScanInput('');
  };

  const liveSelectedOrder = selectedOrder
    ? orders.find((o) => o.id === selectedOrder.id) || null
    : null;

  return (
    <div className="flex flex-col gap-5">
      {/* Barcode / QR Quick Scan Bar */}
      <div className="rounded-[16px] border border-[#DAC0C2] bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <QrCode className="w-5 h-5 text-[#4E051A] shrink-0" />
          <div>
            <h2 className="text-[14px] font-bold text-[#22191A]">
              QR / Barcode Workshop Quick-Advance
            </h2>
            <p className="text-[12px] text-[#544244]">
              Scan or enter Order ID slip to advance its stage instantly (zero-click flow).
            </p>
          </div>
        </div>
        <form onSubmit={handleScanLookup} className="flex items-center gap-2">
          <input
            type="text"
            value={scanInput}
            onChange={(e) => setScanInput(e.target.value)}
            placeholder="Scan ID e.g. ST-1002"
            className="rounded-full border border-[#DAC0C2] px-4 py-2 text-[13px] font-mono focus:border-[#4E051A] focus:outline-none w-44 sm:w-52"
          />
          <button
            type="submit"
            className="rounded-full bg-[#4E051A] text-white px-5 py-2 text-[12px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] cursor-pointer whitespace-nowrap"
          >
            Advance Stage
          </button>
        </form>
      </div>

      {scanFeedback && (
        <div className="rounded-[10px] border border-[#DAC0C2] bg-[#FFF0F1] px-4 py-2 text-[13px] font-bold text-[#4E051A]">
          {scanFeedback}
        </div>
      )}

      {/* Horizontal Drag-and-Drop Kanban Board */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4 min-w-[1160px]">
          {PIPELINE_STAGES.map((stage) => {
            const stageOrders = orders.filter((o) => o.status === stage);
            return (
              <div
                key={stage}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDrop(e, stage)}
                className="w-[240px] shrink-0 rounded-[14px] border border-[#DAC0C2] bg-[#FFF8F7] p-3 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-[12px] font-bold uppercase tracking-wider text-[#4E051A]">
                    {stage}
                  </span>
                  <span className="font-mono text-[12px] font-bold text-[#544244] tabular-nums">
                    {stageOrders.length}
                  </span>
                </div>

                <div className="flex flex-col gap-2.5 min-h-[160px]">
                  {stageOrders.length === 0 && (
                    <div className="rounded-[10px] border border-dashed border-[#DAC0C2] p-4 text-center text-[11px] text-[#877274]">
                      Drop order here
                    </div>
                  )}
                  {stageOrders.map((ord) => {
                    const urgency = getUrgencyMeta(ord.dueDate, ord.status);
                    const remaining = Math.max(0, ord.totalCost - ord.amountPaid);
                    return (
                      <article
                        key={ord.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, ord.id)}
                        className="rounded-[12px] border border-[#DAC0C2] bg-white p-3 flex flex-col gap-2 cursor-grab active:cursor-grabbing hover:border-[#4E051A]"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-[11px] font-bold text-[#7D571B]">
                            {ord.id}
                          </span>
                          {urgency.isUrgent && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#BA1A1A]">
                              <AlertCircle className="w-3 h-3" />
                              {urgency.label}
                            </span>
                          )}
                        </div>

                        <div>
                          <div className="text-[13px] font-bold text-[#22191A] leading-tight">
                            {ord.customerName}
                          </div>
                          <div className="text-[12px] text-[#544244]">{ord.garmentType}</div>
                        </div>

                        <div className="flex items-center gap-1.5 text-[11px] text-[#544244]">
                          <Tag className="w-3 h-3 text-[#4E051A] shrink-0" />
                          <span className="truncate">
                            {ord.fabricRack} · {ord.fabricMeters}m
                          </span>
                        </div>

                        <div className="pt-2 border-t border-[#F5E4E5] flex items-center justify-between text-[11px] font-mono tabular-nums">
                          <span className="text-[#22191A] font-bold">{formatPKR(ord.totalCost)}</span>
                          <span className={remaining > 0 ? 'text-[#4E051A]' : 'text-[#004425]'}>
                            {remaining > 0 ? `Due ${formatPKR(remaining)}` : 'Paid'}
                          </span>
                        </div>

                        {stage === 'Pending Approval' ? (
                          <div className="flex gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => acceptOnlineOrder(ord.id)}
                              className="flex-1 rounded-full bg-[#004425] text-white py-1 text-[11px] font-bold cursor-pointer inline-flex items-center justify-center gap-1"
                            >
                              <Check className="w-3 h-3" /> Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => rejectOnlineOrder(ord.id)}
                              className="rounded-full border border-[#BA1A1A] text-[#BA1A1A] px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(ord)}
                            className="w-full rounded-lg border border-[#DAC0C2] py-1 text-[11px] font-bold text-[#4E051A] hover:bg-[#FFF0F1] cursor-pointer"
                          >
                            Details &amp; QR Slip
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Order Details, Financial Breakdown & Printable QR Slip Modal */}
      {liveSelectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-[#22191A]/60 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl rounded-[20px] border border-[#DAC0C2] bg-white overflow-hidden my-auto">
            <div className="px-6 py-4 bg-[#FFF8F7] border-b border-[#DAC0C2] flex items-center justify-between">
              <div>
                <div className="font-mono text-[12px] text-[#7D571B]">{liveSelectedOrder.id}</div>
                <h3 className="font-headline text-[20px] text-[#22191A]">
                  {liveSelectedOrder.customerName} — {liveSelectedOrder.garmentType}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#F5E4E5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 sm:grid-cols-12 gap-6">
              {/* Printable QR Ticket */}
              <div className="sm:col-span-4 flex flex-col items-center justify-between gap-3 rounded-[14px] border border-[#DAC0C2] bg-[#FFF8F7] p-4 text-center">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#4E051A]">
                  Saifi Tailors Slip
                </div>
                <QRCodeSVG
                  value={liveSelectedOrder.id}
                  size={112}
                  fgColor="#4E051A"
                  bgColor="#FFFFFF"
                />
                <div>
                  <div className="font-mono text-[16px] font-bold text-[#22191A]">
                    {liveSelectedOrder.id}
                  </div>
                  <div className="text-[11px] text-[#544244]">
                    {liveSelectedOrder.fabricRack} · {liveSelectedOrder.fabricColor}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#4E051A] text-[#4E051A] bg-white px-4 py-1.5 text-[11px] font-bold hover:bg-[#FFF0F1] cursor-pointer no-print"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Slip
                </button>
              </div>

              {/* Editable Production & Financial Details */}
              <div className="sm:col-span-8 flex flex-col gap-3 text-[13px]">
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-bold text-[#544244]">Stage</span>
                    <select
                      value={liveSelectedOrder.status}
                      onChange={(e) =>
                        updateOrderStage(liveSelectedOrder.id, e.target.value as OrderStage)
                      }
                      className="rounded-[8px] border border-[#DAC0C2] px-2.5 py-2 bg-white"
                    >
                      {PIPELINE_STAGES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-bold text-[#544244]">Assign Karigar</span>
                    <select
                      value={liveSelectedOrder.karigarId || ''}
                      onChange={(e) =>
                        updateOrderDetails(liveSelectedOrder.id, {
                          karigarId: e.target.value || undefined,
                        })
                      }
                      className="rounded-[8px] border border-[#DAC0C2] px-2.5 py-2 bg-white"
                    >
                      <option value="">Unassigned</option>
                      {karigars.map((k) => (
                        <option key={k.id} value={k.id}>
                          {k.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-bold text-[#544244]">Rack Location</span>
                    <input
                      value={liveSelectedOrder.fabricRack}
                      onChange={(e) =>
                        updateOrderDetails(liveSelectedOrder.id, { fabricRack: e.target.value })
                      }
                      className="rounded-[8px] border border-[#DAC0C2] px-2.5 py-2"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-bold text-[#544244]">Fabric Meters</span>
                    <input
                      type="number"
                      step="0.25"
                      value={liveSelectedOrder.fabricMeters}
                      onChange={(e) =>
                        updateOrderDetails(liveSelectedOrder.id, {
                          fabricMeters: Number(e.target.value) || 0,
                        })
                      }
                      className="rounded-[8px] border border-[#DAC0C2] px-2.5 py-2 font-mono tabular-nums"
                    />
                  </label>
                </div>

                {/* Financials */}
                <div className="pt-3 border-t border-[#F5E4E5] grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-bold text-[#544244]">Discount (PKR)</span>
                    <input
                      type="number"
                      value={liveSelectedOrder.discount}
                      onChange={(e) =>
                        updateOrderDetails(liveSelectedOrder.id, {
                          discount: Number(e.target.value) || 0,
                        })
                      }
                      className="rounded-[8px] border border-[#DAC0C2] px-2.5 py-2 font-mono tabular-nums"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-bold text-[#544244]">Amount Paid (PKR)</span>
                    <input
                      type="number"
                      value={liveSelectedOrder.amountPaid}
                      onChange={(e) =>
                        updateOrderDetails(liveSelectedOrder.id, {
                          amountPaid: Number(e.target.value) || 0,
                        })
                      }
                      className="rounded-[8px] border border-[#DAC0C2] px-2.5 py-2 font-mono tabular-nums"
                    />
                  </label>
                </div>

                <div className="rounded-[10px] bg-[#FFF0F1] p-3 flex items-center justify-between text-[13px] font-mono tabular-nums">
                  <span>Total: {formatPKR(liveSelectedOrder.totalCost)}</span>
                  <span className="font-bold text-[#4E051A]">
                    Balance: {formatPKR(Math.max(0, liveSelectedOrder.totalCost - liveSelectedOrder.amountPaid))}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
