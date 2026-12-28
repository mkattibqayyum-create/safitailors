import { useState, type FormEvent } from 'react';
import { Loader2, MapPin, MessageCircle, Send, X } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { ATELIER_PROFILE } from '../../data/seedData';
import { buildRatesContextText, findTrackingOrder, formatPKR } from '../../utils/tailorMath';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface AiConciergeDrawerProps {
  prefillOrderId?: string;
  onClose: () => void;
}

export function AiConciergeDrawer({ prefillOrderId, onClose }: AiConciergeDrawerProps) {
  const { rates, orders } = useAtelier();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: `Assalam-o-Alaikum! Welcome to Saifi Tailors 24/7 AI Concierge. Ask me about live stitching rates, shop timings, Gulberg Lahore location, or share an Order ID (like ${prefillOrderId || 'ST-1001'}) for instant status.`,
    },
  ]);
  const [input, setInput] = useState(
    prefillOrderId ? `What is the status of order ${prefillOrderId}?` : ''
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendMessage = async (textToSend: string) => {
    const cleaned = textToSend.trim();
    if (!cleaned || loading) return;
    const nextHistory = [...messages, { role: 'user' as const, text: cleaned }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    setError('');

    const orderIdMatch = cleaned.match(/ST-\d+/i);
    const matchedOrder = orderIdMatch
      ? findTrackingOrder(orders, orderIdMatch[0])
      : findTrackingOrder(orders, cleaned);
    const orderLookupSummary = matchedOrder
      ? `Order ${matchedOrder.id}: ${matchedOrder.garmentType}, Stage=${matchedOrder.status}, Due=${matchedOrder.dueDate}, Total=${formatPKR(
          matchedOrder.totalCost
        )}, Paid=${formatPKR(matchedOrder.amountPaid)}, Remaining=${formatPKR(
          Math.max(0, matchedOrder.totalCost - matchedOrder.amountPaid)
        )}.`
      : '';

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: cleaned,
          history: messages.slice(-6),
          ratesContext: buildRatesContextText(rates),
          orderLookupSummary,
        }),
      });
      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        setError(data.error || 'Unable to reach AI concierge right now.');
        return;
      }
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply! }]);
    } catch {
      setError('Network error reaching the AI concierge endpoint.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const quickFaqs = [
    'What are your stitching rates?',
    'Shop timings & location?',
    'Check status of ST-1001',
    'How does courier fabric work?',
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#22191A]/50 flex justify-end overflow-x-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="WhatsApp and AI Concierge"
    >
      <div className="w-full sm:max-w-md h-full bg-[#FFF8F7] border-l border-[#DAC0C2] flex flex-col overflow-x-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-[#4E051A] text-white flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#FDC981] font-bold">
              24/7 Support
            </div>
            <h2 className="font-headline text-[19px]">Saifi Tailors AI Concierge</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Concierge"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shop quick links bar */}
        <div className="px-5 py-2.5 bg-white border-b border-[#DAC0C2] flex items-center justify-between gap-2 text-[12px]">
          <a
            href={ATELIER_PROFILE.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-bold text-[#4E051A] hover:underline"
          >
            <MapPin className="w-3.5 h-3.5" />
            Google Maps
          </a>
          <a
            href={`https://wa.me/${ATELIER_PROFILE.whatsappNumber}?text=${encodeURIComponent(
              'Assalam-o-Alaikum Saifi Tailors, I have a tailoring inquiry.'
            )}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-bold text-[#004425] hover:underline"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp {ATELIER_PROFILE.phone}
          </a>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`max-w-[88%] rounded-[14px] px-4 py-2.5 text-[14px] leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'self-end bg-[#4E051A] text-white'
                  : 'self-start bg-white border border-[#DAC0C2] text-[#22191A]'
              }`}
            >
              {msg.text}
            </div>
          ))}
          {loading && (
            <div className="self-start inline-flex items-center gap-2 rounded-[14px] bg-white border border-[#DAC0C2] px-4 py-2.5 text-[13px] text-[#544244]">
              <Loader2 className="w-4 h-4 animate-spin text-[#4E051A]" />
              Checking atelier rates &amp; order status...
            </div>
          )}
          {error && (
            <div role="alert" className="rounded-[12px] border border-[#BA1A1A]/30 bg-[#FFDAD6] px-4 py-2.5 text-[13px] text-[#93000A]">
              {error}
            </div>
          )}
        </div>

        {/* Quick FAQ Chips */}
        <div className="px-5 py-2.5 border-t border-[#F5E4E5] bg-white flex flex-wrap gap-1.5">
          {quickFaqs.map((faq) => (
            <button
              key={faq}
              type="button"
              onClick={() => void sendMessage(faq)}
              className="px-3 py-1 rounded-full border border-[#DAC0C2] bg-[#FFF8F7] text-[12px] text-[#4E051A] hover:bg-[#FBEAEB] cursor-pointer"
            >
              {faq}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="p-4 bg-white border-t border-[#DAC0C2] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask rates, timings, or ST-1001..."
            className="flex-1 rounded-full border border-[#DAC0C2] bg-[#FFF8F7] px-4 py-2.5 text-[14px] focus:border-[#4E051A] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="w-10 h-10 rounded-full bg-[#4E051A] text-white flex items-center justify-center hover:bg-[#6B1D2F] disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
