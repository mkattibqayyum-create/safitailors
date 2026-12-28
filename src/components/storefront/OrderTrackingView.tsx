import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Search,
  Sparkles,
} from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { ATELIER_PROFILE } from '../../data/seedData';
import type { OrderRecord } from '../../types/tailor';
import { findTrackingOrder, formatPKR, TRACKING_STAGES } from '../../utils/tailorMath';

interface OrderTrackingViewProps {
  initialQuery?: string;
  onBack: () => void;
  onOpenConcierge: (prefillOrderId?: string) => void;
}

export function OrderTrackingView({
  initialQuery = '',
  onBack,
  onOpenConcierge,
}: OrderTrackingViewProps) {
  const { orders } = useAtelier();
  const [queryInput, setQueryInput] = useState(initialQuery || 'ST-1001');
  const [result, setResult] = useState<OrderRecord | undefined>(() =>
    findTrackingOrder(orders, initialQuery || 'ST-1001')
  );
  const [searched, setSearched] = useState(true);

  useEffect(() => {
    if (initialQuery) {
      setQueryInput(initialQuery);
      setResult(findTrackingOrder(orders, initialQuery));
      setSearched(true);
    }
  }, [initialQuery, orders]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setSearched(true);
    setResult(findTrackingOrder(orders, queryInput));
  };

  const handleQuickSample = (id: string) => {
    setQueryInput(id);
    setResult(findTrackingOrder(orders, id));
    setSearched(true);
  };

  const stageIndex = result
    ? result.status === 'Pending Approval'
      ? -1
      : TRACKING_STAGES.indexOf(result.status)
    : -1;

  return (
    <div className="min-h-screen w-full bg-[#FFF8F7] overflow-x-hidden">
      <div className="w-full">
        {/* Header */}
        <header className="sticky top-0 z-30 w-full bg-white border-b border-[#DAC0C2] px-4 sm:px-6 lg:px-10 py-3.5 sm:py-4">
          <div className="max-w-[1000px] mx-auto flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 min-h-[40px] text-[13px] font-bold text-[#4E051A] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Storefront</span>
              </button>
              <span className="hidden sm:inline text-[#DAC0C2]">·</span>
              <span className="hidden sm:inline font-headline text-[18px] text-[#22191A] truncate">
                Order Tracking Portal
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpenConcierge(result?.id)}
              className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] rounded-full bg-[#004425] text-white px-3.5 sm:px-4 py-2 text-[11px] sm:text-[12px] font-bold uppercase tracking-wider hover:bg-[#002C16] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>WhatsApp Status</span>
            </button>
          </div>
        </header>

        <main className="max-w-[1000px] mx-auto p-4 sm:p-6 lg:p-10 flex flex-col gap-6 sm:gap-8">
          <div className="max-w-xl">
            <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#7D571B]">
              Multi-Channel Live Lookup
            </span>
            <h1 className="font-headline text-[28px] lg:text-[34px] text-[#22191A] mt-1">
              Track Your Bespoke Suit
            </h1>
            <p className="text-[14px] text-[#544244] mt-2">
              Enter your unique Order ID (for example <span className="font-mono">ST-1001</span>) or registered mobile number to inspect cutting, stitching, quality check, and balance details.
            </p>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <label className="relative flex-1 flex items-center">
              <span className="sr-only">Order ID or mobile number</span>
              <Search className="w-4 h-4 absolute left-4 text-[#544244]" />
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Order ID (ST-1001) or Mobile (03004128890)"
                className="w-full rounded-full border border-[#DAC0C2] bg-white pl-11 pr-5 py-3 text-[14px] font-mono text-[#22191A] focus:border-[#4E051A] focus:ring-1 focus:ring-[#4E051A] focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="rounded-full bg-[#4E051A] text-white px-8 py-3 text-[13px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] whitespace-nowrap cursor-pointer"
            >
              Check Status
            </button>
          </form>

          {/* Quick Demo Lookup Buttons */}
          <div className="flex flex-wrap items-center gap-2 text-[12px]">
            <span className="text-[#544244] font-bold">Quick lookup:</span>
            {['ST-1001', 'ST-1002', 'ST-1003', 'ST-1004', 'ST-1006'].map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => handleQuickSample(id)}
                className={`px-3 py-1 rounded-md font-mono border cursor-pointer ${
                  queryInput.toUpperCase() === id
                    ? 'border-[#4E051A] bg-[#4E051A] text-white'
                    : 'border-[#DAC0C2] bg-white text-[#22191A] hover:border-[#4E051A]'
                }`}
              >
                {id}
              </button>
            ))}
          </div>

          {/* Result Card */}
          {searched && !result && (
            <div className="rounded-[16px] border border-[#DAC0C2] bg-white p-8 text-center">
              <h2 className="font-headline text-[20px] text-[#4E051A]">
                No order found for &ldquo;{queryInput}&rdquo;
              </h2>
              <p className="text-[14px] text-[#544244] mt-2">
                Double-check your Order ID or contact Saifi Tailors on WhatsApp at{' '}
                <span className="font-mono font-bold">{ATELIER_PROFILE.phone}</span>.
              </p>
            </div>
          )}

          {result && (
            <div className="rounded-[16px] border border-[#DAC0C2] bg-white overflow-hidden">
              <div className="p-6 border-b border-[#F5E4E5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-[12px] text-[#7D571B] font-bold uppercase tracking-wider">
                    <span>Order {result.id}</span>
                    <span>·</span>
                    <span>{result.source === 'online' ? 'Online Booking' : 'In-Store'}</span>
                  </div>
                  <h2 className="font-headline text-[24px] text-[#22191A] mt-1">
                    {result.garmentType}
                  </h2>
                  <p className="text-[14px] text-[#544244]">
                    {result.fabricColor} · Target Date{' '}
                    <span className="font-mono text-[#22191A]">{result.dueDate}</span>
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#544244]">
                    Current Stage
                  </div>
                  <div className="font-headline text-[22px] text-[#4E051A] mt-0.5">
                    {result.status}
                  </div>
                </div>
              </div>

              {/* Visual Progress Pipeline */}
              <div className="p-6 bg-[#FFF8F7] border-b border-[#F5E4E5]">
                {result.status === 'Pending Approval' ? (
                  <div className="flex items-center gap-3 text-[14px] text-[#7D571B]">
                    <Sparkles className="w-5 h-5 shrink-0" />
                    <span>
                      Your online booking is awaiting master tailor intake confirmation before entering the Cutting stage.
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                    {TRACKING_STAGES.map((stage, idx) => {
                      const done = idx <= stageIndex;
                      const current = idx === stageIndex;
                      return (
                        <div key={stage} className="flex flex-col gap-1.5">
                          <div
                            className={`h-2 rounded-full ${
                              done ? 'bg-[#4E051A]' : 'bg-[#E7D6D7]'
                            }`}
                          />
                          <div className="flex items-center gap-1">
                            {done && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#4E051A] shrink-0" />
                            )}
                            <span
                              className={`text-[12px] ${
                                current
                                  ? 'font-bold text-[#4E051A]'
                                  : done
                                  ? 'text-[#22191A]'
                                  : 'text-[#877274]'
                              }`}
                            >
                              {stage}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Financial Breakdown */}
              <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-6">
                <div>
                  <div className="text-[12px] text-[#544244]">Total Suit Cost</div>
                  <div className="font-mono text-[18px] font-bold text-[#22191A] tabular-nums mt-1">
                    {formatPKR(result.totalCost)}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] text-[#544244]">Discount Applied</div>
                  <div className="font-mono text-[18px] text-[#544244] tabular-nums mt-1">
                    {formatPKR(result.discount)}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] text-[#544244]">Amount Paid</div>
                  <div className="font-mono text-[18px] font-bold text-[#004425] tabular-nums mt-1">
                    {formatPKR(result.amountPaid)}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] text-[#544244]">Remaining Balance</div>
                  <div className="font-mono text-[18px] font-bold text-[#4E051A] tabular-nums mt-1">
                    {formatPKR(Math.max(0, result.totalCost - result.amountPaid))}
                  </div>
                </div>
              </div>

              {result.status === 'Ready' && (
                <div className="px-6 py-4 bg-[#FFF0F1] border-t border-[#DAC0C2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-[13px] text-[#22191A]">
                    Your suit is pressed and ready for pickup at {ATELIER_PROFILE.address}.
                  </span>
                  <a
                    href={`https://wa.me/${ATELIER_PROFILE.whatsappNumber}?text=${encodeURIComponent(
                      `Assalam-o-Alaikum, I would like to confirm pickup for ready order ${result.id} (Balance: ${formatPKR(
                        Math.max(0, result.totalCost - result.amountPaid)
                      )}).`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#004425] text-white px-5 py-2 text-[12px] font-bold uppercase tracking-wider hover:bg-[#002C16] whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Confirm Pickup
                  </a>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
