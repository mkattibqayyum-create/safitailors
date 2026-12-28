import { useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle, ShoppingBag, Trash2, X } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { ATELIER_PROFILE } from '../../data/seedData';
import { useDesignOrderStore } from '../../store/useDesignOrderStore';
import type { OrderRecord } from '../../types/tailor';
import { calculateCartSubtotal, formatStyleSummary } from '../../utils/designCatalog';
import { formatPKR } from '../../utils/tailorMath';

interface CartDrawerProps {
  onClose: () => void;
  onTrackOrder: (orderId: string) => void;
}

export function CartDrawer({ onClose, onTrackOrder }: CartDrawerProps) {
  const { createOrder } = useAtelier();
  const { cart, removeFromCart, clearCart } = useDesignOrderStore();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [error, setError] = useState('');
  const [placedOrders, setPlacedOrders] = useState<OrderRecord[] | null>(null);

  const subtotal = calculateCartSubtotal(cart);

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!customerName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid mobile number for order tracking.');
      return;
    }
    setError('');
    const created: OrderRecord[] = cart.map((item) => {
      const styleNote = formatStyleSummary(item.styleAddOns);
      const combinedNotes = [
        `Design: ${item.designName} (${item.styleTag})`,
        styleNote,
        item.referenceNotes,
      ]
        .filter(Boolean)
        .join(' | ');

      const combinedAddOns = [
        ...item.selectedModifiers,
        ...(item.designSurcharge > 0
          ? [
              {
                id: `design-${item.id}`,
                name: `Design: ${item.designName}`,
                price: item.designSurcharge,
                karigarPayout: Math.round(item.designSurcharge * 0.4),
              },
            ]
          : []),
        ...(item.styleOptionsSurcharge > 0
          ? [
              {
                id: `style-${item.id}`,
                name: 'Style Upgrades',
                price: item.styleOptionsSurcharge,
                karigarPayout: Math.round(item.styleOptionsSurcharge * 0.4),
              },
            ]
          : []),
      ];

      return createOrder({
        customerName,
        customerPhone,
        customerEmail,
        garmentType: item.categoryName,
        source: 'online',
        fabricOrigin: item.fabricOrigin,
        measurementMode: item.measurementMode,
        onlineMeasurements: item.onlineMeasurements,
        addOns: combinedAddOns,
        referencePhotoUrl: item.referencePhotoUrl,
        referenceNotes: combinedNotes,
        fabricColor: item.fabricColor,
        dueDate: item.dueDate,
        status: 'Pending Approval',
      });
    });
    setPlacedOrders(created);
    clearCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#22191A]/55 flex justify-end overflow-x-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Tailoring cart"
    >
      <div className="w-full sm:max-w-md bg-[#FFF8F7] h-full flex flex-col border-l border-[#DAC0C2] shadow-2xl overflow-x-hidden">
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-white border-b border-[#DAC0C2] flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShoppingBag className="w-5 h-5 text-[#4E051A] shrink-0" />
            <h2 className="font-headline text-[19px] sm:text-[20px] text-[#4E051A] truncate">
              {placedOrders ? 'Orders Confirmed' : `Tailoring Cart (${cart.length})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart drawer"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#544244] hover:bg-[#FFF0F1] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6">
          {placedOrders ? (
            <div className="flex flex-col gap-5">
              <div className="rounded-[14px] bg-white border border-[#DAC0C2] p-5 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-7 h-7 text-[#004425] shrink-0" />
                  <div>
                    <h3 className="font-headline text-[18px] text-[#22191A]">
                      {placedOrders.length} {placedOrders.length === 1 ? 'Suit' : 'Suits'} Booked
                    </h3>
                    <p className="text-[12px] text-[#544244]">
                      Synced directly to the Saifi Tailors workshop queue.
                    </p>
                  </div>
                </div>
                <div className="divide-y divide-[#F5E4E5] border-t border-[#F5E4E5]">
                  {placedOrders.map((ord) => (
                    <div key={ord.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-mono text-[14px] font-bold text-[#4E051A]">{ord.id}</div>
                        <div className="text-[13px] text-[#22191A]">{ord.garmentType}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-[13px] font-bold tabular-nums">
                          {formatPKR(ord.totalCost)}
                        </div>
                        <button
                          type="button"
                          onClick={() => onTrackOrder(ord.id)}
                          className="text-[12px] font-bold text-[#4E051A] hover:underline cursor-pointer"
                        >
                          Track Status
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <a
                href={`https://wa.me/${ATELIER_PROFILE.whatsappNumber}?text=${encodeURIComponent(
                  `Assalam-o-Alaikum Saifi Tailors, I placed orders ${placedOrders
                    .map((o) => o.id)
                    .join(', ')} for ${customerName}.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#004425] text-white px-5 py-3 text-[13px] font-bold hover:bg-[#002C16]"
              >
                <MessageCircle className="w-4 h-4" />
                Share Booking on WhatsApp
              </a>
            </div>
          ) : cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-16">
              <span className="w-12 h-12 rounded-full bg-[#FFF0F1] border border-[#DAC0C2] flex items-center justify-center text-[#544244]">
                <ShoppingBag className="w-5 h-5" />
              </span>
              <h3 className="font-headline text-[18px] text-[#22191A]">Your cart is empty</h3>
              <p className="text-[13px] text-[#544244] max-w-xs">
                Browse any category, select a design or upload your own reference photo, and add it here.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {cart.map((item) => (
                <article
                  key={item.id}
                  className="rounded-[14px] bg-white border border-[#DAC0C2] p-4 flex gap-3.5"
                >
                  {item.referencePhotoUrl ? (
                    <img
                      src={item.referencePhotoUrl}
                      alt={item.designName}
                      className="w-16 h-20 rounded-[8px] object-cover object-top shrink-0 border border-[#F5E4E5]"
                    />
                  ) : (
                    <div className="w-16 h-20 rounded-[8px] bg-[#FFF0F1] border border-[#F5E4E5] flex items-center justify-center shrink-0 text-[10px] font-bold text-[#7D571B] text-center px-1">
                      Custom
                    </div>
                  )}
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-[11px] font-bold text-[#7D571B]">
                          {item.categoryName} · {item.styleTag}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.designName}`}
                          className="text-[#877274] hover:text-[#BA1A1A] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <h3 className="font-bold text-[14px] text-[#22191A] truncate">
                        {item.designName}
                      </h3>
                      <p className="text-[11px] text-[#544244] mt-0.5 line-clamp-2">
                        {formatStyleSummary(item.styleAddOns)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#544244]">
                        {item.measurementMode === 'dukaan' ? 'In-store naap' : 'Online naap'}
                      </span>
                      <span className="font-mono font-bold text-[#4E051A] tabular-nums">
                        {formatPKR(item.totalPrice)}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {!placedOrders && cart.length > 0 && (
          <form
            onSubmit={handleCheckout}
            className="p-4 sm:p-6 bg-white border-t border-[#DAC0C2] flex flex-col gap-3"
          >
            <div className="flex items-center justify-between text-[16px] font-bold text-[#4E051A] pb-2 border-b border-[#F5E4E5]">
              <span>Estimated Subtotal</span>
              <span className="font-mono tabular-nums">{formatPKR(subtotal)}</span>
            </div>

            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Full Name *"
              className="w-full min-h-[44px] rounded-[10px] border border-[#DAC0C2] px-3.5 py-2 text-[14px] focus:border-[#4E051A] focus:outline-none"
            />
            <input
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="WhatsApp Mobile Number *"
              className="w-full min-h-[44px] rounded-[10px] border border-[#DAC0C2] px-3.5 py-2 text-[14px] font-mono focus:border-[#4E051A] focus:outline-none"
            />
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="Email (optional)"
              className="w-full min-h-[44px] rounded-[10px] border border-[#DAC0C2] px-3.5 py-2 text-[14px] focus:border-[#4E051A] focus:outline-none"
            />

            {error && (
              <p role="alert" className="text-[12px] font-bold text-[#BA1A1A]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[46px] inline-flex items-center justify-center rounded-full bg-[#4E051A] text-white px-6 py-3 text-[13px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] cursor-pointer"
            >
              Confirm &amp; Book {cart.length} {cart.length === 1 ? 'Suit' : 'Suits'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
