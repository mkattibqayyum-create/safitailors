import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  Menu,
  Ruler,
  Scissors,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { CATEGORY_DESIGNS, getStyleOptionsForCategory } from '../../data/designCatalog';
import { ATELIER_PROFILE } from '../../data/seedData';
import { useDesignOrderStore } from '../../store/useDesignOrderStore';
import type {
  CartItem,
  DesignStyleTag,
  FabricOrigin,
  MeasurementMode,
  OrderItemAddOn,
} from '../../types/tailor';
import {
  calculateCustomizedGarmentPrice,
  calculateStyleOptionsSurcharge,
  categoryNameToSlug,
  countCartUnits,
  filterDesigns,
  validateDesignImageFile,
} from '../../utils/designCatalog';
import { formatPKR } from '../../utils/tailorMath';
import { SafeImage } from '../SafeImage';

interface DesignSelectionViewProps {
  categorySlug: string;
  onSelectCategory: (slug: string, name: string) => void;
  onBackToStorefront: () => void;
  onOpenCart: () => void;
  onOpenTracking: () => void;
}

const STYLE_TABS: Array<'All' | DesignStyleTag> = ['All', 'Classic', 'Modern', 'Wedding'];

export function DesignSelectionView({
  categorySlug,
  onSelectCategory,
  onBackToStorefront,
  onOpenCart,
  onOpenTracking,
}: DesignSelectionViewProps) {
  const { categories, rates } = useAtelier();
  const {
    selectedDesignId,
    selectedDesign,
    customUpload,
    isCustomUploadSelected,
    styleAddOns,
    cart,
    selectCategory,
    selectDesign,
    selectCustomUpload,
    updateCustomUploadNotes,
    clearCustomUpload,
    updateStyleField,
    toggleExtraModifier,
    addToCart,
  } = useDesignOrderStore();

  const [step, setStep] = useState<'designs' | 'customize'>('designs');
  const [styleFilter, setStyleFilter] = useState<'All' | DesignStyleTag>('All');
  const [uploadError, setUploadError] = useState('');
  const [addedToast, setAddedToast] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Customization step local form fields
  const [fabricOrigin, setFabricOrigin] = useState<FabricOrigin>('in-person');
  const [fabricColor, setFabricColor] = useState('');
  const [measurementMode, setMeasurementMode] = useState<MeasurementMode>('dukaan');
  const [measurements, setMeasurements] = useState({
    neck: '',
    chest: '',
    waist: '',
    shoulder: '',
    sleeve: '',
    length: '',
    trouserLength: '',
  });
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 10);
    return d.toISOString().slice(0, 10);
  });

  const activeCategory = useMemo(() => {
    return (
      categories.find((c) => (c.slug || categoryNameToSlug(c.name)) === categorySlug) ??
      categories[0]
    );
  }, [categories, categorySlug]);

  const resolvedSlug = activeCategory?.slug || categoryNameToSlug(activeCategory?.name || 'shalwar-qameez');
  const resolvedName = activeCategory?.name || 'Shalwar Qameez';

  useEffect(() => {
    selectCategory(resolvedSlug, resolvedName);
  }, [resolvedSlug, resolvedName, selectCategory]);

  const basePrice = useMemo(() => {
    const matched = rates.find(
      (r) => r.type === 'base' && r.name.toLowerCase() === resolvedName.toLowerCase()
    );
    return matched?.price ?? activeCategory?.basePrice ?? 2800;
  }, [rates, resolvedName, activeCategory]);

  const addOnModifiers = useMemo(() => rates.filter((r) => r.type === 'addon'), [rates]);
  const styleOptions = useMemo(() => getStyleOptionsForCategory(resolvedSlug), [resolvedSlug]);

  const filteredDesigns = useMemo(
    () => filterDesigns(CATEGORY_DESIGNS, resolvedSlug, styleFilter),
    [resolvedSlug, styleFilter]
  );

  const hasValidSelection =
    (Boolean(selectedDesignId) && selectedDesign?.categorySlug === resolvedSlug) ||
    isCustomUploadSelected;

  const selectedModifiers: OrderItemAddOn[] = addOnModifiers
    .filter((m) => styleAddOns.extraModifierIds.includes(m.id))
    .map((m) => ({ id: m.id, name: m.name, price: m.price, karigarPayout: m.karigarPayout }));

  const activeDesignSurcharge = isCustomUploadSelected
    ? 0
    : selectedDesign?.categorySlug === resolvedSlug
      ? selectedDesign.designSurcharge
      : 0;

  const styleOptionsSurcharge = calculateStyleOptionsSurcharge(styleOptions, styleAddOns);

  const pricing = calculateCustomizedGarmentPrice({
    basePrice,
    designSurcharge: activeDesignSurcharge,
    styleOptionsSurcharge,
    modifiers: selectedModifiers,
  });

  const cartUnits = countCartUnits(cart);

  const handleCategorySwitch = (slug: string, name: string) => {
    selectCategory(slug, name);
    setStyleFilter('All');
    setStep('designs');
    setUploadError('');
    setAddedToast('');
    onSelectCategory(slug, name);
  };

  const handleCustomFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = validateDesignImageFile(file);
    if (!validation.ok) {
      setUploadError(validation.error ?? 'Invalid file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadError('');
        selectCustomUpload({
          imageDataUrl: reader.result,
          fileName: file.name,
          notes: customUpload?.notes ?? '',
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleActivateCustomCard = () => {
    if (!isCustomUploadSelected) {
      selectCustomUpload({
        imageDataUrl: customUpload?.imageDataUrl ?? '',
        fileName: customUpload?.fileName ?? '',
        notes: customUpload?.notes ?? '',
      });
    }
  };

  const handleProceedToCustomize = () => {
    if (!hasValidSelection) return;
    setStep('customize');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddItemToCart = () => {
    const activeNotes = isCustomUploadSelected
      ? customUpload?.notes?.trim() || ''
      : selectedDesign?.shortDescription || '';
    const summaryLabel = isCustomUploadSelected
      ? customUpload?.fileName
        ? `Custom Design (${customUpload.fileName})`
        : 'Custom Uploaded Design'
      : selectedDesign?.name || `${resolvedName} Bespoke`;

    const newItem: CartItem = {
      id: `CART-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      categorySlug: resolvedSlug,
      categoryName: resolvedName,
      designId: isCustomUploadSelected ? null : selectedDesign?.id ?? null,
      designName: summaryLabel,
      styleTag: isCustomUploadSelected
        ? 'Custom Upload'
        : selectedDesign?.styleTag ?? 'Classic',
      isCustomUpload: isCustomUploadSelected,
      referencePhotoUrl: isCustomUploadSelected
        ? customUpload?.imageDataUrl || undefined
        : selectedDesign?.imageUrl,
      referenceNotes: activeNotes || undefined,
      styleAddOns: { ...styleAddOns },
      selectedModifiers,
      fabricOrigin,
      fabricColor: fabricColor.trim() || 'To be confirmed',
      measurementMode,
      onlineMeasurements: measurementMode === 'online' ? { ...measurements } : undefined,
      dueDate,
      basePrice: pricing.basePrice,
      designSurcharge: pricing.designSurcharge,
      styleOptionsSurcharge: pricing.styleOptionsSurcharge,
      addOnsTotal: pricing.addOnsTotal,
      totalPrice: pricing.totalPrice,
      quantity: 1,
    };

    addToCart(newItem);
    setAddedToast(`${summaryLabel} added to your tailoring cart.`);
    onOpenCart();
  };

  const previewImageUrl = isCustomUploadSelected
    ? customUpload?.imageDataUrl || ''
    : selectedDesign?.categorySlug === resolvedSlug
      ? selectedDesign.imageUrl
      : '';

  const previewTitle = isCustomUploadSelected
    ? 'Your Custom Reference Design'
    : selectedDesign?.categorySlug === resolvedSlug
      ? selectedDesign.name
      : resolvedName;

  return (
    <div className="min-h-screen w-full bg-[#FFF8F7] overflow-x-hidden">
      <div className="w-full">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 w-full bg-white border-b border-[#DAC0C2] px-4 sm:px-6 lg:px-10 py-3.5 lg:py-4">
          <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-3 lg:gap-6">
            <button
              type="button"
              onClick={onBackToStorefront}
              className="inline-flex items-center gap-1.5 sm:gap-2 font-headline text-[17px] sm:text-[19px] lg:text-[21px] text-[#4E051A] hover:text-[#6B1D2F] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>SAIFI TAILORS</span>
            </button>

            <nav aria-label="Storefront utility navigation" className="hidden lg:flex items-center gap-7">
              <button
                type="button"
                onClick={onBackToStorefront}
                className="font-label text-[13px] font-bold text-[#22191A] hover:text-[#4E051A] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => setStep('designs')}
                className={`font-label text-[13px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                  step === 'designs'
                    ? 'text-[#4E051A] underline underline-offset-4'
                    : 'text-[#22191A] hover:text-[#4E051A]'
                }`}
              >
                1. Designs
              </button>
              <button
                type="button"
                disabled={!hasValidSelection}
                onClick={handleProceedToCustomize}
                className={`font-label text-[13px] font-bold whitespace-nowrap shrink-0 ${
                  !hasValidSelection
                    ? 'text-[#9F8B8D] cursor-not-allowed'
                    : step === 'customize'
                      ? 'text-[#4E051A] underline underline-offset-4 cursor-pointer'
                      : 'text-[#22191A] hover:text-[#4E051A] cursor-pointer'
                }`}
              >
                2. Style &amp; Naap
              </button>
              <button
                type="button"
                onClick={onOpenTracking}
                className="font-label text-[13px] font-bold text-[#22191A] hover:text-[#4E051A] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Track Order
              </button>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] rounded-full bg-[#4E051A] text-white px-3.5 sm:px-5 py-2 lg:py-2.5 text-[11px] sm:text-[12px] lg:text-[13px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span className="font-mono tabular-nums">Cart ({cartUnits})</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                className="lg:hidden w-10 h-10 rounded-full border border-[#DAC0C2] bg-white text-[#22191A] flex items-center justify-center hover:bg-[#FFF0F1] shrink-0 cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <nav
              aria-label="Mobile designs navigation"
              className="lg:hidden max-w-[1280px] mx-auto mt-3 pt-3 border-t border-[#F5E4E5] flex flex-col gap-1"
            >
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onBackToStorefront();
                }}
                className="min-h-[44px] px-3 rounded-[10px] flex items-center text-left text-[15px] font-bold text-[#22191A] hover:bg-[#FFF0F1] cursor-pointer"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setStep('designs');
                }}
                className={`min-h-[44px] px-3 rounded-[10px] flex items-center text-left text-[15px] font-bold hover:bg-[#FFF0F1] cursor-pointer ${
                  step === 'designs' ? 'text-[#4E051A]' : 'text-[#22191A]'
                }`}
              >
                1. Designs
              </button>
              <button
                type="button"
                disabled={!hasValidSelection}
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleProceedToCustomize();
                }}
                className={`min-h-[44px] px-3 rounded-[10px] flex items-center text-left text-[15px] font-bold ${
                  !hasValidSelection
                    ? 'text-[#9F8B8D] cursor-not-allowed'
                    : step === 'customize'
                      ? 'text-[#4E051A] hover:bg-[#FFF0F1] cursor-pointer'
                      : 'text-[#22191A] hover:bg-[#FFF0F1] cursor-pointer'
                }`}
              >
                2. Style &amp; Naap
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenTracking();
                }}
                className="min-h-[44px] px-3 rounded-[10px] flex items-center text-left text-[15px] font-bold text-[#22191A] hover:bg-[#FFF0F1] cursor-pointer"
              >
                Track Order
              </button>
            </nav>
          )}
        </header>

        {/* Category Switcher Strip */}
        <div className="bg-white/80 border-b border-[#DAC0C2] px-4 sm:px-6 lg:px-10 py-3 overflow-x-auto">
          <div className="max-w-[1280px] mx-auto flex items-center gap-2 min-w-max">
            {categories.slice(0, 5).map((cat) => {
              const slug = cat.slug || categoryNameToSlug(cat.name);
              const isCurrent = slug === resolvedSlug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategorySwitch(slug, cat.name)}
                  className={`min-h-[40px] px-4 py-2 rounded-full text-[13px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#4E051A] text-white'
                      : 'bg-[#FFF0F1] text-[#544244] hover:text-[#4E051A] hover:bg-[#F5E4E5]'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 lg:py-10">
          {addedToast && (
            <div
              role="status"
              className="mb-6 rounded-[12px] border border-[#004425]/25 bg-[#EAF5EF] px-4 py-3 flex items-center justify-between gap-3 text-[13px] font-bold text-[#004425]"
            >
              <span>{addedToast}</span>
              <button
                type="button"
                onClick={onOpenCart}
                className="underline underline-offset-2 whitespace-nowrap cursor-pointer"
              >
                View Cart
              </button>
            </div>
          )}

          {step === 'designs' ? (
            <div className="flex flex-col gap-8">
              {/* Heading + Filter Tabs */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-[12px] font-bold text-[#7D571B] uppercase tracking-[0.14em]">
                    Step 1 of 2 · Design Gallery
                  </span>
                  <h1 className="font-display text-[30px] lg:text-[38px] leading-[1.15] text-[#22191A] text-balance">
                    {resolvedName} Designs
                  </h1>
                  <p className="font-body text-[14px] text-[#544244] max-w-2xl">
                    Select a stitching template below or upload your own reference photo. Starting base stitching:{' '}
                    <span className="font-mono font-bold text-[#4E051A] tabular-nums">
                      {formatPKR(basePrice)}
                    </span>
                  </p>
                </div>

                {/* Filter Tabs (Classic / Modern / Wedding) */}
                <div
                  role="tablist"
                  aria-label="Filter designs by style"
                  className="inline-flex max-w-full overflow-x-auto items-center gap-1 p-1 rounded-lg bg-[#F5E4E5] self-start md:self-auto"
                >
                  {STYLE_TABS.map((tab) => {
                    const active = styleFilter === tab;
                    return (
                      <button
                        key={tab}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => setStyleFilter(tab)}
                        className={`min-h-[38px] px-3.5 sm:px-4 py-2 rounded-md text-[13px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-white text-[#4E051A] shadow-xs'
                            : 'text-[#544244] hover:text-[#22191A]'
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clean 3-Column Grid of Category Designs + Upload Your Own Design Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {filteredDesigns.map((design) => {
                  const isSelected = !isCustomUploadSelected && selectedDesignId === design.id;
                  const displayPrice = basePrice + design.designSurcharge;
                  return (
                    <button
                      key={design.id}
                      type="button"
                      onClick={() => selectDesign(design)}
                      aria-pressed={isSelected}
                      className={`group text-left rounded-[16px] overflow-hidden flex flex-col border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E051A] ${
                        isSelected
                          ? 'border-[#4E051A] bg-[#FFF0F1] ring-2 ring-[#4E051A]/15 -translate-y-0.5'
                          : 'border-[#DAC0C2] bg-white hover:border-[#4E051A] hover:-translate-y-0.5'
                      }`}
                    >
                      <div className="aspect-[3/4] w-full bg-[#F5E4E5] overflow-hidden relative">
                        <SafeImage
                          src={design.imageUrl}
                          alt={`${design.name} — ${design.categoryName}`}
                          className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                            design.imagePosition === 'center' ? 'object-center' : 'object-top'
                          }`}
                          fallbackLabel={design.name}
                        />
                        {isSelected && (
                          <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#4E051A] text-white px-3 py-1.5 text-[12px] font-bold">
                            <Check className="w-3.5 h-3.5" />
                            Selected
                          </div>
                        )}
                      </div>

                      <div className="p-5 flex flex-col justify-between flex-1 gap-3">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2 text-[12px] text-[#7D571B] font-bold">
                            <span>{design.styleTag}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#544244] font-normal">{design.defaultCollar}</span>
                          </div>
                          <h2 className="font-headline text-[19px] leading-snug text-[#22191A] group-hover:text-[#4E051A]">
                            {design.name}
                          </h2>
                          <p className="font-body text-[13px] leading-relaxed text-[#544244]">
                            {design.shortDescription}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#F5E4E5] flex items-center justify-between gap-2">
                          <span className="font-mono text-[14px] font-bold text-[#4E051A] tabular-nums">
                            {formatPKR(displayPrice)}
                          </span>
                          <span
                            className={`text-[12px] font-bold ${
                              isSelected ? 'text-[#4E051A]' : 'text-[#544244] group-hover:text-[#4E051A]'
                            }`}
                          >
                            {isSelected ? 'Selected' : 'Select Design'}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}

                {/* Always-Present "Upload Your Own Design" Card */}
                <div
                  onClick={handleActivateCustomCard}
                  className={`rounded-[16px] overflow-hidden flex flex-col border border-dashed transition-all duration-200 ${
                    isCustomUploadSelected
                      ? 'border-[#4E051A] bg-[#FFF0F1] ring-2 ring-[#4E051A]/15'
                      : 'border-[#877274] bg-white hover:border-[#4E051A]'
                  }`}
                >
                  <div className="aspect-[3/4] w-full bg-[#FFF8F7] border-b border-[#F5E4E5] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
                    {customUpload?.imageDataUrl ? (
                      <>
                        <img
                          src={customUpload.imageDataUrl}
                          alt="Uploaded custom reference"
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            clearCustomUpload();
                          }}
                          className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 text-[#BA1A1A] px-3 py-1.5 text-[12px] font-bold hover:bg-white cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                        <div className="relative z-10 mt-auto w-full text-left text-white">
                          <div className="text-[12px] font-bold flex items-center gap-1.5">
                            <Check className="w-4 h-4" />
                            Custom image ready
                          </div>
                          <div className="text-[11px] opacity-90 truncate">
                            {customUpload.fileName}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-3">
                        <span className="w-14 h-14 rounded-full bg-[#FFF0F1] border border-[#DAC0C2] flex items-center justify-center text-[#4E051A]">
                          <ImagePlus className="w-6 h-6" />
                        </span>
                        <div className="flex flex-col gap-1">
                          <h2 className="font-headline text-[19px] text-[#22191A]">
                            Upload Your Own Design
                          </h2>
                          <p className="text-[13px] text-[#544244] max-w-[230px]">
                            Attach a Pinterest, collar, cuff, or pocket reference photo (JPG or PNG, up to 2 MB).
                          </p>
                        </div>
                        <label
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#4E051A] bg-white px-5 py-2 text-[12px] font-bold uppercase tracking-wider text-[#4E051A] hover:bg-[#FBEAEB] cursor-pointer"
                        >
                          <ImagePlus className="w-4 h-4" />
                          Choose JPG / PNG
                          <input
                            type="file"
                            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                            onChange={handleCustomFileChange}
                            className="sr-only"
                          />
                        </label>
                        {uploadError && (
                          <p role="alert" className="text-[12px] font-bold text-[#BA1A1A]">
                            {uploadError}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex flex-col gap-3 flex-1 justify-between">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="custom-design-notes"
                        className="text-[12px] font-bold text-[#544244]"
                      >
                        Extra Design Notes
                      </label>
                      <textarea
                        id="custom-design-notes"
                        rows={3}
                        value={customUpload?.notes ?? ''}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => updateCustomUploadNotes(e.target.value)}
                        placeholder="Describe collar shape, embroidery placement, cuff or pocket details..."
                        className="w-full rounded-[10px] border border-[#DAC0C2] bg-white px-3 py-2 text-[13px] text-[#22191A] placeholder:text-[#877274] focus:border-[#4E051A] focus:outline-none resize-none"
                      />
                    </div>

                    <div className="pt-2 border-t border-[#F5E4E5] flex items-center justify-between gap-2">
                      <span className="font-mono text-[14px] font-bold text-[#4E051A] tabular-nums">
                        {formatPKR(basePrice)}
                      </span>
                      <span className="text-[12px] font-bold text-[#4E051A]">
                        {isCustomUploadSelected ? 'Selected' : 'Use Custom'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticky-Style Action Footer Bar */}
              <div className="rounded-[16px] bg-white border border-[#DAC0C2] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[12px] font-bold uppercase tracking-wider text-[#7D571B]">
                    {hasValidSelection ? 'Selected Design' : 'Choose a Design'}
                  </span>
                  {hasValidSelection ? (
                    <div className="flex flex-wrap items-center gap-2 text-[15px] font-bold text-[#22191A]">
                      <span>{previewTitle}</span>
                      <span aria-hidden="true" className="text-[#877274]">·</span>
                      <span className="font-mono text-[#4E051A] tabular-nums">
                        From {formatPKR(pricing.basePrice + pricing.designSurcharge)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[14px] text-[#544244]">
                      Click any design card above or use &ldquo;Upload Your Own Design&rdquo; to continue.
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!hasValidSelection}
                  onClick={handleProceedToCustomize}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-[13px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap ${
                    hasValidSelection
                      ? 'bg-[#4E051A] text-white hover:bg-[#6B1D2F] cursor-pointer'
                      : 'bg-[#DAC0C2] text-[#544244] cursor-not-allowed'
                  }`}
                >
                  <span>Continue to Style &amp; Naap</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* Step 2: Style Add-ons (Collar, Cuff, Fit, Buttons/Lining) & Measurements (Naap) / Add to Cart */
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <button
                    type="button"
                    onClick={() => setStep('designs')}
                    className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#4E051A] hover:underline mb-2 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to {resolvedName} Designs
                  </button>
                  <h1 className="font-display text-[28px] lg:text-[34px] leading-tight text-[#22191A]">
                    Customize Style &amp; Naap
                  </h1>
                  <p className="text-[14px] text-[#544244]">
                    Step 2 of 2 · Configure collar, cuff, fit, buttons/lining, and measurements for{' '}
                    <strong className="text-[#22191A]">{previewTitle}</strong>.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Options & Measurements */}
                <div className="lg:col-span-7 flex flex-col gap-6">
                  {/* Style Options Group */}
                  {(
                    [
                      ['collar', 'Collar Style', styleOptions.collar],
                      ['cuff', 'Cuff & Sleeve Finish', styleOptions.cuff],
                      ['fit', 'Fit Profile', styleOptions.fit],
                      ['buttonsLining', 'Buttons & Lining', styleOptions.buttonsLining],
                    ] as const
                  ).map(([field, label, optionsList]) => (
                    <section
                      key={field}
                      className="rounded-[16px] bg-white border border-[#DAC0C2] p-5 flex flex-col gap-3"
                    >
                      <h2 className="font-title text-[15px] font-bold text-[#22191A]">{label}</h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {optionsList.map((opt) => {
                          const active = styleAddOns[field] === opt.label;
                          return (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() => updateStyleField(field, opt.label)}
                              className={`p-3.5 rounded-[12px] border text-left flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#4E051A] bg-[#FFF0F1] text-[#4E051A]'
                                  : 'border-[#DAC0C2] bg-white text-[#22191A] hover:border-[#4E051A]'
                              }`}
                            >
                              <div>
                                <div className="text-[13px] font-bold flex items-center gap-1.5">
                                  {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                                  {opt.label}
                                </div>
                                <div className="text-[11px] text-[#544244] mt-0.5">{opt.detail}</div>
                              </div>
                              <span className="font-mono text-[12px] font-bold tabular-nums whitespace-nowrap">
                                {opt.priceDelta > 0 ? `+${formatPKR(opt.priceDelta)}` : 'Incl.'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  ))}

                  {/* Extra Workshop Modifiers */}
                  <section className="rounded-[16px] bg-white border border-[#DAC0C2] p-5 flex flex-col gap-3">
                    <h2 className="font-title text-[15px] font-bold text-[#22191A]">
                      Optional Craftsmanship Add-ons
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {addOnModifiers.map((addon) => {
                        const checked = styleAddOns.extraModifierIds.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => toggleExtraModifier(addon.id)}
                            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-[10px] border text-left cursor-pointer ${
                              checked
                                ? 'border-[#4E051A] bg-[#FBEAEB] text-[#4E051A]'
                                : 'border-[#DAC0C2] bg-white text-[#22191A] hover:border-[#4E051A]'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Scissors className="w-4 h-4 shrink-0" />
                              <div>
                                <div className="text-[13px] font-bold">{addon.name}</div>
                                {addon.description && (
                                  <div className="text-[11px] text-[#544244]">{addon.description}</div>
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

                  {/* Fabric Origin & Target Date */}
                  <section className="rounded-[16px] bg-white border border-[#DAC0C2] p-5 flex flex-col gap-4">
                    <h2 className="font-title text-[15px] font-bold text-[#22191A]">
                      Fabric Origin &amp; Delivery Target
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        { id: 'in-person' as const, label: 'Drop In-Person' },
                        { id: 'courier' as const, label: 'Send via Courier' },
                        { id: 'atelier' as const, label: 'Atelier Stock' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFabricOrigin(opt.id)}
                          className={`px-3 py-2.5 rounded-[10px] border text-[13px] font-bold cursor-pointer ${
                            fabricOrigin === opt.id
                              ? 'border-[#4E051A] bg-[#4E051A] text-white'
                              : 'border-[#DAC0C2] bg-white text-[#22191A] hover:border-[#4E051A]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="flex flex-col gap-1">
                        <span className="text-[12px] font-bold text-[#544244]">Fabric Color / Shade</span>
                        <input
                          type="text"
                          value={fabricColor}
                          onChange={(e) => setFabricColor(e.target.value)}
                          placeholder="e.g. Navy Wool, Ivory Boski"
                          className="rounded-[10px] border border-[#DAC0C2] px-3.5 py-2 text-[14px] focus:border-[#4E051A] focus:outline-none"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[12px] font-bold text-[#544244]">Preferred Delivery Date</span>
                        <input
                          type="date"
                          value={dueDate}
                          onChange={(e) => setDueDate(e.target.value)}
                          className="rounded-[10px] border border-[#DAC0C2] px-3.5 py-2 text-[14px] font-mono focus:border-[#4E051A] focus:outline-none"
                        />
                      </label>
                    </div>
                  </section>

                  {/* Measurements (Naap) */}
                  <section className="rounded-[16px] bg-white border border-[#DAC0C2] p-5 flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-title text-[15px] font-bold text-[#22191A]">
                        Measurements (Naap — Inches)
                      </h2>
                      <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F5E4E5]">
                        <button
                          type="button"
                          onClick={() => setMeasurementMode('dukaan')}
                          className={`px-3 py-1.5 rounded-md text-[12px] font-bold cursor-pointer ${
                            measurementMode === 'dukaan'
                              ? 'bg-white text-[#4E051A]'
                              : 'text-[#544244] hover:text-[#22191A]'
                          }`}
                        >
                          Dukaan par naap dein ge
                        </button>
                        <button
                          type="button"
                          onClick={() => setMeasurementMode('online')}
                          className={`px-3 py-1.5 rounded-md text-[12px] font-bold cursor-pointer ${
                            measurementMode === 'online'
                              ? 'bg-white text-[#4E051A]'
                              : 'text-[#544244] hover:text-[#22191A]'
                          }`}
                        >
                          Enter Online
                        </button>
                      </div>
                    </div>

                    {measurementMode === 'dukaan' ? (
                      <div className="rounded-[12px] border border-[#DAC0C2] bg-[#FFF8F7] p-4 flex items-center gap-3 text-[13px] text-[#544244]">
                        <Ruler className="w-5 h-5 text-[#4E051A] shrink-0" />
                        <span>
                          Visit <strong className="text-[#22191A]">{ATELIER_PROFILE.address}</strong> after checkout for your complimentary master measurement fitting.
                        </span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                          ['neck', 'Neck'],
                          ['chest', 'Chest'],
                          ['waist', 'Waist'],
                          ['shoulder', 'Shoulder'],
                          ['sleeve', 'Sleeve'],
                          ['length', 'Length'],
                          ['trouserLength', 'Trouser Len'],
                        ].map(([key, label]) => (
                          <label key={key} className="flex flex-col gap-1">
                            <span className="text-[11px] font-bold text-[#544244]">{label}</span>
                            <input
                              type="number"
                              step="0.5"
                              value={measurements[key as keyof typeof measurements]}
                              onChange={(e) =>
                                setMeasurements((prev) => ({ ...prev, [key]: e.target.value }))
                              }
                              placeholder="e.g. 16.5"
                              className="w-full rounded-[8px] border border-[#DAC0C2] px-2.5 py-1.5 text-[13px] font-mono tabular-nums focus:border-[#4E051A] focus:outline-none"
                            />
                          </label>
                        ))}
                      </div>
                    )}
                  </section>
                </div>

                {/* Right Column: Sticky Purchase Summary Module */}
                <aside className="lg:col-span-5 lg:sticky lg:top-6 rounded-[16px] bg-white border border-[#DAC0C2] overflow-hidden">
                  {previewImageUrl && (
                    <div className="aspect-[4/3] w-full bg-[#F5E4E5] overflow-hidden">
                      <SafeImage
                        src={previewImageUrl}
                        alt={previewTitle}
                        className="w-full h-full object-cover object-top"
                        fallbackLabel={previewTitle}
                      />
                    </div>
                  )}

                  <div className="p-6 flex flex-col gap-4">
                    <div>
                      <div className="text-[12px] text-[#7D571B] font-bold">
                        {resolvedName} · {isCustomUploadSelected ? 'Custom Upload' : selectedDesign?.styleTag}
                      </div>
                      <h3 className="font-headline text-[22px] text-[#22191A] mt-0.5">
                        {previewTitle}
                      </h3>
                    </div>

                    <div className="text-[13px] text-[#544244] space-y-1 border-y border-[#F5E4E5] py-3">
                      <div>
                        Collar: <strong className="text-[#22191A]">{styleAddOns.collar}</strong>
                      </div>
                      <div>
                        Cuff: <strong className="text-[#22191A]">{styleAddOns.cuff}</strong>
                      </div>
                      <div>
                        Fit: <strong className="text-[#22191A]">{styleAddOns.fit}</strong>
                      </div>
                      <div>
                        Buttons &amp; Lining:{' '}
                        <strong className="text-[#22191A]">{styleAddOns.buttonsLining}</strong>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5 text-[14px]">
                      <div className="flex justify-between">
                        <span className="text-[#544244]">Base Stitching ({resolvedName})</span>
                        <span className="font-mono tabular-nums">{formatPKR(pricing.basePrice)}</span>
                      </div>
                      {pricing.designSurcharge > 0 && (
                        <div className="flex justify-between">
                          <span className="text-[#544244]">Design Tailoring</span>
                          <span className="font-mono tabular-nums">
                            +{formatPKR(pricing.designSurcharge)}
                          </span>
                        </div>
                      )}
                      {pricing.styleOptionsSurcharge > 0 && (
                        <div className="flex justify-between">
                          <span className="text-[#544244]">Style Upgrades</span>
                          <span className="font-mono tabular-nums">
                            +{formatPKR(pricing.styleOptionsSurcharge)}
                          </span>
                        </div>
                      )}
                      {pricing.addOnsTotal > 0 && (
                        <div className="flex justify-between">
                          <span className="text-[#544244]">Workshop Add-ons</span>
                          <span className="font-mono tabular-nums">
                            +{formatPKR(pricing.addOnsTotal)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between pt-2.5 mt-1 border-t border-[#DAC0C2] font-bold text-[#4E051A] text-[18px]">
                        <span>Item Total</span>
                        <span className="font-mono tabular-nums">{formatPKR(pricing.totalPrice)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddItemToCart}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#4E051A] text-white px-6 py-3.5 text-[13px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Add to Cart
                    </button>

                    <button
                      type="button"
                      onClick={() => setStep('designs')}
                      className="w-full text-center text-[13px] font-bold text-[#544244] hover:text-[#4E051A] cursor-pointer"
                    >
                      Change Design Template
                    </button>
                  </div>
                </aside>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
