import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import {
  Check,
  CheckCircle2,
  ImagePlus,
  MessageCircle,
  Printer,
  Ruler,
  Scissors,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import {
  formatMeasurementSummary,
  getMeasurementSpecForCategory,
  type FitPreference,
} from '../../data/measurementSpecs';
import { ATELIER_PROFILE } from '../../data/seedData';
import { useDesignOrderStore } from '../../store/useDesignOrderStore';
import type {
  CartItem,
  FabricOrigin,
  MeasurementMode,
  OrderItemAddOn,
  OrderRecord,
} from '../../types/tailor';
import { categoryNameToSlug, validateDesignImageFile } from '../../utils/designCatalog';
import { calculateOrderTotals, formatPKR } from '../../utils/tailorMath';
import { GarmentMeasurementDiagram } from './GarmentMeasurementDiagram';

interface CustomOrderModalProps {
  initialCategory?: string;
  onClose: () => void;
  onTrackOrder: (orderId: string) => void;
  onAddedToCart?: () => void;
}

const FIT_OPTIONS: FitPreference[] = ['Slim', 'Regular', 'Loose'];

export function CustomOrderModal({
  initialCategory,
  onClose,
  onTrackOrder,
  onAddedToCart,
}: CustomOrderModalProps) {
  const { categories, rates, createOrder } = useAtelier();
  const { addToCart } = useDesignOrderStore();
  const baseDefault = initialCategory || categories[0]?.name || 'Shalwar Qameez';

  const [garmentType, setGarmentType] = useState(baseDefault);
  const [measurementMode, setMeasurementMode] = useState<MeasurementMode>('online');
  const [measurementValues, setMeasurementValues] = useState<Record<string, string>>({});
  const [activeMeasurementKey, setActiveMeasurementKey] = useState<string | null>('shoulder');
  const [fitPreference, setFitPreference] = useState<FitPreference>('Regular');
  const [tailoringNotes, setTailoringNotes] = useState('');

  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);

  const [referencePhotoUrl, setReferencePhotoUrl] = useState('');
  const [referenceFileName, setReferenceFileName] = useState('');
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [fabricOrigin, setFabricOrigin] = useState<FabricOrigin>('in-person');
  const [fabricColor, setFabricColor] = useState('');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 10);
    return d.toISOString().slice(0, 10);
  });

  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const measurementSpec = getMeasurementSpecForCategory(garmentType);

  const addOnOptions = rates.filter((r) => r.type === 'addon');
  const matchedBaseRate = rates.find(
    (r) => r.type === 'base' && r.name.toLowerCase() === garmentType.toLowerCase()
  );
  const basePrice = matchedBaseRate?.price ?? 2800;

  const selectedAddOns: OrderItemAddOn[] = addOnOptions
    .filter((r) => selectedAddonIds.includes(r.id))
    .map((r) => ({ id: r.id, name: r.name, price: r.price, karigarPayout: r.karigarPayout }));

  const totals = calculateOrderTotals({
    basePrice,
    addOns: selectedAddOns,
    discount: 0,
    amountPaid: 0,
  });

  const handleCategoryChange = (nextCategory: string) => {
    setGarmentType(nextCategory);
    const nextSpec = getMeasurementSpecForCategory(nextCategory);
    setActiveMeasurementKey(nextSpec.fields[0]?.key ?? null);
    setError('');
  };

  const handleDiagramSelectField = (fieldKey: string) => {
    setActiveMeasurementKey(fieldKey);
    const targetInput = inputRefs.current[fieldKey];
    if (targetInput) {
      targetInput.focus();
    }
  };

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const processReferenceFile = (file: File) => {
    const validation = validateDesignImageFile(file);
    if (!validation.ok) {
      setError(validation.error ?? 'Please upload a valid JPG or PNG image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReferencePhotoUrl(reader.result);
        setReferenceFileName(file.name);
        setError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processReferenceFile(file);
    e.target.value = '';
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processReferenceFile(file);
  };

  const buildCombinedNotes = () => {
    const parts: string[] = [];
    if (measurementMode === 'online') {
      parts.push(formatMeasurementSummary(measurementSpec, measurementValues, fitPreference));
    } else {
      parts.push(`Fit: ${fitPreference} · Dukaan par naap dein ge`);
    }
    if (tailoringNotes.trim()) {
      parts.push(`Notes: ${tailoringNotes.trim()}`);
    }
    return parts.join(' | ');
  };

  const handleAddToCart = () => {
    const cartItem: CartItem = {
      id: `CART-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      categorySlug: categoryNameToSlug(garmentType),
      categoryName: garmentType,
      designId: null,
      designName: referenceFileName
        ? `Custom Design (${referenceFileName})`
        : `${garmentType} Custom Order`,
      styleTag: referencePhotoUrl ? 'Custom Upload' : 'Classic',
      isCustomUpload: Boolean(referencePhotoUrl),
      referencePhotoUrl: referencePhotoUrl || undefined,
      referenceNotes: buildCombinedNotes(),
      styleAddOns: {
        collar: '',
        cuff: '',
        fit: fitPreference,
        buttonsLining: selectedAddOns.map((a) => a.name).join(' + ') || 'Standard',
        extraModifierIds: [...selectedAddonIds],
      },
      selectedModifiers: selectedAddOns,
      fabricOrigin,
      fabricColor: fabricColor.trim() || 'To be confirmed',
      measurementMode,
      onlineMeasurements:
        measurementMode === 'online'
          ? {
              ...measurementValues,
              fitPreference,
              tailoringNotes: tailoringNotes.trim() || undefined,
            }
          : {
              fitPreference,
              tailoringNotes: tailoringNotes.trim() || undefined,
            },
      dueDate,
      basePrice: totals.basePrice,
      designSurcharge: 0,
      styleOptionsSurcharge: 0,
      addOnsTotal: totals.addOnsTotal,
      totalPrice: totals.totalCost,
      quantity: 1,
    };

    addToCart(cartItem);
    if (onAddedToCart) {
      onAddedToCart();
    } else {
      onClose();
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError('Please enter your full name in section 5 before confirming.');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid mobile number for order tracking.');
      return;
    }
    setError('');
    const order = createOrder({
      customerName,
      customerPhone,
      customerEmail,
      garmentType,
      source: 'online',
      fabricOrigin,
      measurementMode,
      onlineMeasurements:
        measurementMode === 'online'
          ? {
              ...measurementValues,
              fitPreference,
              tailoringNotes: tailoringNotes.trim() || undefined,
            }
          : {
              fitPreference,
              tailoringNotes: tailoringNotes.trim() || undefined,
            },
      addOns: selectedAddOns,
      referencePhotoUrl: referencePhotoUrl || undefined,
      referenceNotes: buildCombinedNotes(),
      fabricColor: fabricColor || 'To be confirmed',
      dueDate,
      status: 'Pending Approval',
    });
    setCreatedOrder(order);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#22191A]/60 flex items-center justify-center p-2 sm:p-5 overflow-y-auto overflow-x-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-order-title"
    >
      <div className="w-[95vw] sm:w-full max-w-4xl rounded-[18px] sm:rounded-[20px] border border-[#DAC0C2] bg-[#FFF8F7] overflow-hidden my-auto max-h-[90vh] flex flex-col shadow-2xl">
        {/* Top Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-white border-b border-[#DAC0C2] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#7D571B]">
              Online Bespoke Booking
            </span>
            <h2 id="custom-order-title" className="font-headline text-[18px] sm:text-[23px] leading-tight text-[#4E051A]">
              {createdOrder ? 'Order Confirmation Receipt' : 'Custom Suit Order & Design Upload'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close custom order modal"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#544244] hover:bg-[#FFF0F1] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body / Receipt */}
        {createdOrder ? (
          <div className="p-6 overflow-y-auto flex-1">
            <div className="flex flex-col gap-6">
              <div className="rounded-[16px] bg-white border border-[#DAC0C2] p-6">
                <div className="flex items-start justify-between gap-4 border-b border-[#F5E4E5] pb-4 mb-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-8 h-8 text-[#004425] shrink-0" />
                    <div>
                      <h3 className="font-headline text-[20px] text-[#22191A]">
                        Booking Received
                      </h3>
                      <p className="text-[13px] text-[#544244]">
                        Your order has synced directly to the Saifi Tailors workshop queue.
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#7D571B]">
                      Order ID
                    </div>
                    <div className="font-mono text-[20px] font-bold text-[#4E051A] tabular-nums">
                      {createdOrder.id}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-[14px]">
                  <div>
                    <span className="text-[#544244]">Customer:</span>{' '}
                    <span className="font-bold text-[#22191A]">{createdOrder.customerName}</span>
                  </div>
                  <div>
                    <span className="text-[#544244]">Mobile:</span>{' '}
                    <span className="font-mono text-[#22191A]">{createdOrder.customerPhone}</span>
                  </div>
                  <div>
                    <span className="text-[#544244]">Garment:</span>{' '}
                    <span className="font-bold text-[#22191A]">{createdOrder.garmentType}</span>
                  </div>
                  <div>
                    <span className="text-[#544244]">Measurements:</span>{' '}
                    <span className="font-bold text-[#22191A]">
                      {createdOrder.measurementMode === 'dukaan'
                        ? 'Dukaan par naap dein ge'
                        : 'Online Submitted'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#544244]">Fabric Origin:</span>{' '}
                    <span className="font-bold text-[#22191A] capitalize">
                      {createdOrder.fabricOrigin}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#544244]">Target Date:</span>{' '}
                    <span className="font-mono text-[#22191A]">{createdOrder.dueDate}</span>
                  </div>
                </div>

                {createdOrder.referenceNotes && (
                  <div className="mt-4 rounded-[10px] bg-[#FFF8F7] border border-[#F5E4E5] p-3 text-[12px] text-[#544244]">
                    {createdOrder.referenceNotes}
                  </div>
                )}

                <div className="mt-5 pt-4 border-t border-[#F5E4E5] flex flex-col gap-1.5 text-[14px]">
                  <div className="flex justify-between">
                    <span className="text-[#544244]">
                      Base Stitching ({createdOrder.garmentType})
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatPKR(createdOrder.basePrice)}
                    </span>
                  </div>
                  {createdOrder.addOns.map((a) => (
                    <div key={a.id} className="flex justify-between">
                      <span className="text-[#544244]">Add-on: {a.name}</span>
                      <span className="font-mono tabular-nums">+{formatPKR(a.price)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 mt-1 border-t border-[#DAC0C2] font-bold text-[#4E051A] text-[16px]">
                    <span>Estimated Total</span>
                    <span className="font-mono tabular-nums">
                      {formatPKR(createdOrder.totalCost)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-full border border-[#4E051A] text-[#4E051A] bg-white px-5 py-2.5 text-[13px] font-bold hover:bg-[#FFF0F1] cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print Receipt
                </button>
                <a
                  href={`https://wa.me/${ATELIER_PROFILE.whatsappNumber}?text=${encodeURIComponent(
                    `Assalam-o-Alaikum Saifi Tailors, I placed custom order ${createdOrder.id} (${createdOrder.garmentType}) for ${createdOrder.customerName}. Estimated total: ${formatPKR(createdOrder.totalCost)}.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#004425] text-white px-5 py-2.5 text-[13px] font-bold hover:bg-[#002C16]"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => onTrackOrder(createdOrder.id)}
                  className="inline-flex items-center justify-center rounded-full bg-[#4E051A] text-white px-6 py-2.5 text-[13px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] cursor-pointer"
                >
                  Track Order
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
            <div className="p-4 sm:p-6 overflow-y-auto overflow-x-hidden flex-1 flex flex-col gap-6 sm:gap-7">
              {/* 1. GARMENT CATEGORY */}
              <section aria-labelledby="step-cat-heading">
                <label
                  id="step-cat-heading"
                  className="block text-[12px] font-bold uppercase tracking-wider text-[#544244] mb-2.5"
                >
                  1. Garment Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-2.5">
                  {categories.map((cat) => {
                    const price =
                      rates.find(
                        (r) => r.type === 'base' && r.name.toLowerCase() === cat.name.toLowerCase()
                      )?.price ?? cat.basePrice;
                    const active = garmentType === cat.name;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleCategoryChange(cat.name)}
                        aria-pressed={active}
                        className={`min-h-[58px] p-3 rounded-[12px] border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#4E051A] bg-[#4E051A] text-white'
                            : 'border-[#DAC0C2] bg-white text-[#22191A] hover:border-[#4E051A]'
                        }`}
                      >
                        <div className="text-[13px] font-bold leading-tight">{cat.name}</div>
                        <div
                          className={`font-mono text-[12px] tabular-nums mt-1 ${
                            active ? 'text-[#FDC981]' : 'text-[#544244]'
                          }`}
                        >
                          {formatPKR(price)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 2. MEASUREMENTS (NAAP) WITH INTERACTIVE DIAGRAM */}
              <section
                aria-labelledby="step-naap-heading"
                className="flex flex-col gap-4 border-t border-[#F0DFE0] pt-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3
                      id="step-naap-heading"
                      className="text-[12px] font-bold uppercase tracking-wider text-[#544244]"
                    >
                      2. Measurements (Naap — Inches) · {measurementSpec.displayName}
                    </h3>
                    <p className="text-[12px] text-[#7D571B] mt-0.5">
                      Click any measurement field to highlight its exact spot on the diagram.
                    </p>
                  </div>

                  <div className="inline-flex w-full sm:w-auto items-center gap-1 p-1 rounded-lg bg-[#F5E4E5]">
                    <button
                      type="button"
                      onClick={() => setMeasurementMode('online')}
                      className={`flex-1 sm:flex-none min-h-[38px] px-3 py-1.5 rounded-md text-[12px] font-bold whitespace-nowrap cursor-pointer ${
                        measurementMode === 'online'
                          ? 'bg-white text-[#4E051A]'
                          : 'text-[#544244] hover:text-[#22191A]'
                      }`}
                    >
                      Enter Online
                    </button>
                    <button
                      type="button"
                      onClick={() => setMeasurementMode('dukaan')}
                      className={`flex-1 sm:flex-none min-h-[38px] px-3 py-1.5 rounded-md text-[12px] font-bold whitespace-nowrap cursor-pointer ${
                        measurementMode === 'dukaan'
                          ? 'bg-white text-[#4E051A]'
                          : 'text-[#544244] hover:text-[#22191A]'
                      }`}
                    >
                      Dukaan par naap dein ge
                    </button>
                  </div>
                </div>

                {measurementMode === 'dukaan' ? (
                  <div className="flex flex-col gap-4">
                    <div className="rounded-[12px] border border-[#DAC0C2] bg-white p-4 flex items-center gap-3 text-[13px] text-[#544244]">
                      <Ruler className="w-5 h-5 text-[#4E051A] shrink-0" />
                      <span>
                        Visit <strong className="text-[#22191A]">{ATELIER_PROFILE.address}</strong> after booking for a complimentary master measurement fitting.
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                      <div className="md:col-span-5 flex flex-col gap-1.5">
                        <span className="text-[12px] font-bold text-[#544244]">Fit Preference</span>
                        <div
                          role="radiogroup"
                          aria-label="Fit preference"
                          className="grid grid-cols-3 gap-1 p-1 rounded-[10px] bg-[#F5E4E5]"
                        >
                          {FIT_OPTIONS.map((fit) => {
                            const active = fitPreference === fit;
                            return (
                              <button
                                key={fit}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() => setFitPreference(fit)}
                                className={`py-2 rounded-[8px] text-[13px] font-bold transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#4E051A] text-white'
                                    : 'text-[#544244] hover:text-[#22191A]'
                                }`}
                              >
                                {fit}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="md:col-span-7 flex flex-col gap-1.5">
                        <label
                          htmlFor="extra-tailoring-notes"
                          className="text-[12px] font-bold text-[#544244]"
                        >
                          Extra Tailoring Notes
                        </label>
                        <textarea
                          id="extra-tailoring-notes"
                          rows={2}
                          value={tailoringNotes}
                          onChange={(e) => setTailoringNotes(e.target.value)}
                          placeholder="Shoulder slope, pocket style, sleeve ease, collar stiffness, or hem instructions..."
                          className="w-full rounded-[10px] border border-[#DAC0C2] bg-white px-3.5 py-2 text-[13px] focus:border-[#4E051A] focus:outline-none resize-none"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                    {/* Interactive SVG Garment Diagram */}
                    <div className="md:col-span-5">
                      <GarmentMeasurementDiagram
                        spec={measurementSpec}
                        activeField={activeMeasurementKey}
                        values={measurementValues}
                        onSelectField={handleDiagramSelectField}
                      />
                    </div>

                    {/* Dynamic Matching Measurement Input Fields + Fit Preference + Notes */}
                    <div className="md:col-span-7 flex flex-col gap-3.5">
                      <div className="grid grid-cols-2 gap-3 rounded-[14px] border border-[#DAC0C2] bg-white p-4">
                        {measurementSpec.fields.map((field) => {
                          const isFocused = activeMeasurementKey === field.key;
                          return (
                            <label
                              key={`${measurementSpec.slug}-${field.key}`}
                              className="flex flex-col gap-1"
                            >
                              <span
                                className={`text-[12px] font-bold transition-colors ${
                                  isFocused ? 'text-[#4E051A]' : 'text-[#544244]'
                                }`}
                              >
                                {field.label}
                              </span>
                              <div className="relative">
                                <input
                                  ref={(el) => {
                                    inputRefs.current[field.key] = el;
                                  }}
                                  type="number"
                                  step="0.25"
                                  min="0"
                                  value={measurementValues[field.key] ?? ''}
                                  onFocus={() => setActiveMeasurementKey(field.key)}
                                  onClick={() => setActiveMeasurementKey(field.key)}
                                  onChange={(e) =>
                                    setMeasurementValues((prev) => ({
                                      ...prev,
                                      [field.key]: e.target.value,
                                    }))
                                  }
                                  placeholder={field.placeholder}
                                  className={`w-full min-h-[42px] rounded-[8px] border px-3 py-2 pr-8 text-[14px] sm:text-[13px] font-mono tabular-nums transition-colors focus:outline-none ${
                                    isFocused
                                      ? 'border-[#4E051A] bg-[#FFF0F1]/60 ring-1 ring-[#4E051A]'
                                      : 'border-[#DAC0C2] bg-white hover:border-[#877274]'
                                  }`}
                                />
                                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-mono text-[#877274] pointer-events-none">
                                  in
                                </span>
                              </div>
                            </label>
                          );
                        })}
                      </div>

                      <div className="rounded-[14px] border border-[#DAC0C2] bg-white p-4 flex flex-col gap-3">
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[12px] font-bold text-[#544244]">Fit Preference</span>
                          <div
                            role="radiogroup"
                            aria-label="Fit preference"
                            className="grid grid-cols-3 gap-1 p-1 rounded-[10px] bg-[#F5E4E5]"
                          >
                            {FIT_OPTIONS.map((fit) => {
                              const active = fitPreference === fit;
                              return (
                                <button
                                  key={fit}
                                  type="button"
                                  role="radio"
                                  aria-checked={active}
                                  onClick={() => setFitPreference(fit)}
                                  className={`py-2 rounded-[8px] text-[13px] font-bold transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#4E051A] text-white'
                                      : 'text-[#544244] hover:text-[#22191A]'
                                  }`}
                                >
                                  {fit}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label
                            htmlFor="extra-tailoring-notes"
                            className="text-[12px] font-bold text-[#544244]"
                          >
                            Extra Tailoring Notes
                          </label>
                          <textarea
                            id="extra-tailoring-notes"
                            rows={2}
                            value={tailoringNotes}
                            onChange={(e) => setTailoringNotes(e.target.value)}
                            placeholder="Shoulder slope, pocket style, sleeve ease, collar stiffness, or hem instructions..."
                            className="w-full rounded-[10px] border border-[#DAC0C2] bg-white px-3.5 py-2 text-[13px] focus:border-[#4E051A] focus:outline-none resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* 3. CUSTOM STYLING MODIFIERS */}
              <section
                aria-labelledby="step-mod-heading"
                className="border-t border-[#F0DFE0] pt-6"
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <label
                    id="step-mod-heading"
                    className="block text-[12px] font-bold uppercase tracking-wider text-[#544244]"
                  >
                    3. Custom Styling Modifiers (Select Multiple)
                  </label>
                  <span className="text-[12px] font-mono text-[#7D571B] tabular-nums">
                    {selectedAddOns.length} selected
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {addOnOptions.map((addon) => {
                    const checked = selectedAddonIds.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggleAddon(addon.id)}
                        className={`flex items-center justify-between gap-3 min-h-[56px] px-3.5 sm:px-4 py-3 rounded-[12px] border text-left transition-colors cursor-pointer ${
                          checked
                            ? 'border-[#4E051A] bg-[#FBEAEB] text-[#4E051A]'
                            : 'border-[#DAC0C2] bg-white text-[#22191A] hover:border-[#4E051A]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                              checked
                                ? 'bg-[#4E051A] border-[#4E051A] text-white'
                                : 'border-[#DAC0C2] bg-white text-transparent'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </span>
                          <div>
                            <div className="text-[13px] font-bold flex items-center gap-1.5">
                              <Scissors className="w-3.5 h-3.5 shrink-0 opacity-70" />
                              {addon.name}
                            </div>
                            {addon.description && (
                              <div className="text-[11px] text-[#544244] mt-0.5">
                                {addon.description}
                              </div>
                            )}
                          </div>
                        </div>
                        <span className="font-mono text-[12px] font-bold tabular-nums whitespace-nowrap">
                          +{formatPKR(addon.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 4. UPLOAD YOUR OWN REFERENCE DESIGN */}
              <section
                aria-labelledby="step-upload-heading"
                className="border-t border-[#F0DFE0] pt-6"
              >
                <label
                  id="step-upload-heading"
                  className="block text-[12px] font-bold uppercase tracking-wider text-[#544244] mb-2.5"
                >
                  4. Upload Your Own Reference Design (JPG / PNG)
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  onChange={handleFileInput}
                  className="sr-only"
                />

                {referencePhotoUrl ? (
                  <div className="rounded-[14px] border border-[#DAC0C2] bg-white p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <img
                      src={referencePhotoUrl}
                      alt="Uploaded reference design preview"
                      className="w-24 h-24 rounded-[10px] object-cover border border-[#F0DFE0] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-bold text-[#004425] flex items-center gap-1.5">
                        <Check className="w-4 h-4" />
                        Reference photo attached
                      </div>
                      <div className="text-[12px] text-[#544244] truncate mt-0.5">
                        {referenceFileName || 'External image URL'}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-full border border-[#4E051A] text-[#4E051A] bg-white px-4 py-1.5 text-[12px] font-bold hover:bg-[#FFF0F1] cursor-pointer"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReferencePhotoUrl('');
                          setReferenceFileName('');
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-[#BA1A1A]/30 text-[#BA1A1A] bg-white px-4 py-1.5 text-[12px] font-bold hover:bg-[#FFDAD6]/40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`rounded-[14px] border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
                      isDraggingFile
                        ? 'border-[#4E051A] bg-[#FFF0F1]'
                        : 'border-[#DAC0C2] bg-white hover:border-[#4E051A]'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2.5">
                      <span className="w-11 h-11 rounded-full bg-[#FFF0F1] text-[#4E051A] flex items-center justify-center">
                        {isDraggingFile ? (
                          <Upload className="w-5 h-5" />
                        ) : (
                          <ImagePlus className="w-5 h-5" />
                        )}
                      </span>
                      <div className="text-[14px] font-bold text-[#22191A]">
                        Drag &amp; drop a design photo, or click to upload
                      </div>
                      <p className="text-[12px] text-[#544244]">
                        Supports JPG or PNG up to 2 MB (collar, cuff, embroidery, or Pinterest inspiration).
                      </p>
                    </div>
                  </div>
                )}

                <input
                  type="url"
                  value={referencePhotoUrl.startsWith('data:') ? '' : referencePhotoUrl}
                  onChange={(e) => {
                    setReferencePhotoUrl(e.target.value);
                    setReferenceFileName(e.target.value ? 'External reference link' : '');
                  }}
                  placeholder="Or paste a Pinterest / web image URL..."
                  className="mt-2.5 w-full rounded-[10px] border border-[#DAC0C2] bg-white px-3.5 py-2 text-[13px] focus:border-[#4E051A] focus:outline-none"
                />
              </section>

              {/* 5. CLIENT DETAILS & FABRIC ORIGIN */}
              <section
                aria-labelledby="step-contact-heading"
                className="border-t border-[#F0DFE0] pt-6 flex flex-col gap-4"
              >
                <label
                  id="step-contact-heading"
                  className="block text-[12px] font-bold uppercase tracking-wider text-[#544244]"
                >
                  5. Contact &amp; Fabric Origin
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="ord-name" className="block text-[12px] font-bold text-[#544244] mb-1">
                      Full Name *
                    </label>
                    <input
                      id="ord-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Bilal Ahmed"
                      className="w-full rounded-[10px] border border-[#DAC0C2] bg-white px-3.5 py-2 text-[14px] focus:border-[#4E051A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ord-phone" className="block text-[12px] font-bold text-[#544244] mb-1">
                      Mobile Number (WhatsApp) *
                    </label>
                    <input
                      id="ord-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="03001234567"
                      className="w-full rounded-[10px] border border-[#DAC0C2] bg-white px-3.5 py-2 text-[14px] font-mono focus:border-[#4E051A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ord-email" className="block text-[12px] font-bold text-[#544244] mb-1">
                      Email (Optional)
                    </label>
                    <input
                      id="ord-email"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full rounded-[10px] border border-[#DAC0C2] bg-white px-3.5 py-2 text-[14px] focus:border-[#4E051A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ord-date" className="block text-[12px] font-bold text-[#544244] mb-1">
                      Preferred Delivery Date
                    </label>
                    <input
                      id="ord-date"
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full rounded-[10px] border border-[#DAC0C2] bg-white px-3.5 py-2 text-[14px] font-mono focus:border-[#4E051A] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <span className="block text-[12px] font-bold text-[#544244] mb-1.5">
                      Fabric Origin
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'in-person' as const, label: 'In-Person' },
                        { id: 'courier' as const, label: 'Courier' },
                        { id: 'atelier' as const, label: 'Shop Stock' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFabricOrigin(opt.id)}
                          className={`py-2 px-2 rounded-[8px] border text-[12px] font-bold cursor-pointer ${
                            fabricOrigin === opt.id
                              ? 'border-[#4E051A] bg-[#4E051A] text-white'
                              : 'border-[#DAC0C2] bg-white text-[#22191A] hover:border-[#4E051A]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="ord-color" className="block text-[12px] font-bold text-[#544244] mb-1.5">
                      Fabric Color / Shade
                    </label>
                    <input
                      id="ord-color"
                      type="text"
                      value={fabricColor}
                      onChange={(e) => setFabricColor(e.target.value)}
                      placeholder="e.g. Ivory Boski, Oxblood Wool"
                      className="w-full rounded-[8px] border border-[#DAC0C2] bg-white px-3.5 py-2 text-[13px] focus:border-[#4E051A] focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {error && (
                <div
                  role="alert"
                  className="rounded-[10px] border border-[#BA1A1A]/30 bg-[#FFDAD6] px-4 py-2.5 text-[13px] font-bold text-[#93000A]"
                >
                  {error}
                </div>
              )}
            </div>

            {/* 5. STICKY BOTTOM LIVE TOTAL PRICE CALCULATOR */}
            <div className="sticky bottom-0 z-10 bg-white border-t border-[#DAC0C2] px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 shrink-0 shadow-[0_-6px_20px_rgba(34,25,26,0.06)]">
              <div className="flex flex-col min-w-0">
                <div className="text-[11px] sm:text-[12px] text-[#544244] flex flex-wrap items-center gap-x-1.5 gap-y-0.5 leading-snug">
                  <span className="truncate max-w-full">
                    Base ({garmentType}):{' '}
                    <strong className="font-mono text-[#22191A] tabular-nums">
                      {formatPKR(totals.basePrice)}
                    </strong>
                  </span>
                  <span aria-hidden="true">+</span>
                  <span>
                    Add-ons ({selectedAddOns.length}):{' '}
                    <strong className="font-mono text-[#22191A] tabular-nums">
                      {formatPKR(totals.addOnsTotal)}
                    </strong>
                  </span>
                </div>
                <div className="font-mono text-[18px] sm:text-[20px] font-bold text-[#4E051A] tabular-nums leading-tight mt-0.5">
                  Total {formatPKR(totals.totalCost)}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto shrink-0">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-full border border-[#4E051A] text-[#4E051A] bg-white px-3 sm:px-5 py-2.5 text-[11px] sm:text-[12px] font-bold uppercase tracking-wider hover:bg-[#FFF0F1] whitespace-nowrap cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  Add to Cart
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center min-h-[44px] rounded-full bg-[#4E051A] text-white px-3 sm:px-6 py-2.5 text-[11px] sm:text-[13px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] whitespace-nowrap cursor-pointer"
                >
                  Confirm Order
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
