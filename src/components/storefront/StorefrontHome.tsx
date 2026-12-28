import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Award,
  Clock,
  Layers,
  Leaf,
  Mail,
  Menu,
  MessageCircle,
  Ruler,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { ATELIER_IMAGES, ATELIER_PROFILE, STOREFRONT_BEST_SELLERS } from '../../data/seedData';
import { useAtelier } from '../../context/AtelierContext';
import { formatPKR } from '../../utils/tailorMath';
import { categoryNameToSlug } from '../../utils/designCatalog';
import { SafeImage } from '../SafeImage';

interface StorefrontHomeProps {
  onOpenOrderBuilder: (categoryName?: string) => void;
  onSelectCategory: (categorySlug: string, categoryName: string) => void;
  onOpenCart: () => void;
  cartCount: number;
  onOpenTracking: () => void;
  onOpenConcierge: () => void;
  onOpenWorkshop: () => void;
}

export function StorefrontHome({
  onOpenOrderBuilder,
  onSelectCategory,
  onOpenCart,
  cartCount,
  onOpenTracking,
  onOpenConcierge,
  onOpenWorkshop,
}: StorefrontHomeProps) {
  const { categories, rates, subscribeNewsletter, newsletterEmails } = useAtelier();
  const [emailInput, setEmailInput] = useState('');
  const [subscribedMsg, setSubscribedMsg] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getLiveBasePrice = (categoryName: string, fallback: number) => {
    const match = rates.find(
      (r) => r.type === 'base' && r.name.toLowerCase() === categoryName.toLowerCase()
    );
    return match ? match.price : fallback;
  };

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = emailInput.trim();
    if (!cleaned || !cleaned.includes('@')) {
      setSubscribedMsg('Please enter a valid email address.');
      return;
    }
    subscribeNewsletter(cleaned);
    setEmailInput('');
    setSubscribedMsg('Thank you — you are added to the Saifi Tailors Atelier Ledger.');
  };

  const categoryCircles = categories.slice(0, 5);

  return (
    <div className="min-h-screen w-full bg-white overflow-x-hidden">
      <div className="w-full bg-[#FFF8F7]">
        {/* 1. Top Navigation Bar (Strict 3-Zone Contract on lg+, Hamburger Menu on <lg) */}
        <header className="sticky top-0 z-30 w-full bg-white border-b border-[#DAC0C2] px-4 sm:px-6 lg:px-10 py-3.5 lg:py-4">
          <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-3 lg:gap-8">
            {/* Zone 1: Brand Wordmark */}
            <a
              href="#top"
              onClick={() => setMobileMenuOpen(false)}
              className="font-headline text-[19px] sm:text-[22px] lg:text-[24px] tracking-tight text-[#4E051A] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E051A] rounded-sm"
            >
              SAIFI TAILORS
            </a>

            {/* Zone 2: 4 Clean Single-Line Nav Links (Desktop lg+) */}
            <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
              <a
                href="#shop"
                className="font-label text-[13px] font-bold text-[#22191A] hover:text-[#4E051A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Shop
              </a>
              <button
                type="button"
                onClick={onOpenTracking}
                className="font-label text-[13px] font-bold text-[#22191A] hover:text-[#4E051A] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Track Order
              </button>
              <a
                href="#our-story"
                className="font-label text-[13px] font-bold text-[#22191A] hover:text-[#4E051A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Our Story
              </a>
              <button
                type="button"
                onClick={onOpenWorkshop}
                className="font-label text-[13px] font-bold text-[#22191A] hover:text-[#4E051A] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Workshop
              </button>
            </nav>

            {/* Zone 3: Cart badge (<lg), Primary Action, & Hamburger (<lg) */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onOpenCart}
                aria-label={`Open tailoring cart (${cartCount} items)`}
                className="relative lg:hidden w-10 h-10 rounded-full border border-[#DAC0C2] bg-white text-[#4E051A] flex items-center justify-center hover:bg-[#FFF0F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E051A] shrink-0 cursor-pointer"
              >
                <ShoppingBag className="w-[18px] h-[18px]" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#4E051A] text-white text-[10px] font-mono font-bold flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenOrderBuilder();
                }}
                className="inline-flex items-center justify-center min-h-[40px] rounded-full bg-[#4E051A] text-white px-3.5 sm:px-5 lg:px-6 py-2 lg:py-2.5 text-[11px] sm:text-[12px] lg:text-[13px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E051A] focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Book Suit
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-menu"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="lg:hidden w-10 h-10 rounded-full border border-[#DAC0C2] bg-white text-[#22191A] flex items-center justify-center hover:bg-[#FFF0F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E051A] shrink-0 cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Slide-Down Hamburger Menu (< lg) */}
          {mobileMenuOpen && (
            <nav
              id="mobile-nav-menu"
              aria-label="Mobile navigation"
              className="lg:hidden max-w-[1280px] mx-auto mt-3 pt-3 border-t border-[#F5E4E5] flex flex-col gap-1"
            >
              <a
                href="#shop"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] px-3 rounded-[10px] flex items-center text-[15px] font-bold text-[#22191A] hover:bg-[#FFF0F1] hover:text-[#4E051A]"
              >
                Shop by Category
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenTracking();
                }}
                className="min-h-[44px] px-3 rounded-[10px] flex items-center text-left text-[15px] font-bold text-[#22191A] hover:bg-[#FFF0F1] hover:text-[#4E051A] cursor-pointer"
              >
                Track Order
              </button>
              <a
                href="#our-story"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] px-3 rounded-[10px] flex items-center text-[15px] font-bold text-[#22191A] hover:bg-[#FFF0F1] hover:text-[#4E051A]"
              >
                Our Story
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenConcierge();
                }}
                className="min-h-[44px] px-3 rounded-[10px] flex items-center text-left text-[15px] font-bold text-[#004425] hover:bg-[#EAF5EF] cursor-pointer"
              >
                WhatsApp &amp; AI Concierge
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenWorkshop();
                }}
                className="min-h-[44px] px-3 rounded-[10px] flex items-center text-left text-[15px] font-bold text-[#4E051A] hover:bg-[#FFF0F1] cursor-pointer"
              >
                Workshop Admin
              </button>
            </nav>
          )}
        </header>

        <main id="top">
          {/* 2. Hero Banner */}
          <section
            aria-label="Featured seasonal campaign"
            className="relative w-full min-h-[480px] sm:min-h-[520px] flex items-end sm:items-center overflow-hidden bg-[#382E2F]"
          >
            <SafeImage
              src={ATELIER_IMAGES.hero}
              alt="Gentleman wearing a tailored oxblood silk bandhgala jacket over an ivory kurta in a sunlit heritage courtyard"
              className="absolute inset-0 w-full h-full object-cover object-[72%_18%] sm:object-[65%_18%] lg:object-[center_18%]"
              fallbackLabel="Saifi Tailors Heritage Atelier"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E1415]/95 via-[#1E1415]/68 to-[#1E1415]/20 sm:bg-gradient-to-r sm:from-[#1E1415]/90 sm:via-[#1E1415]/52 sm:to-transparent" />

            <div className="relative z-10 w-full max-w-[1280px] mx-auto px-5 sm:px-6 lg:px-10 pt-28 pb-10 sm:py-14">
              <div className="max-w-lg flex flex-col items-start gap-3.5 sm:gap-4">
                <span className="font-label text-[11px] sm:text-[12px] font-bold text-[#FDC981] uppercase tracking-[0.15em]">
                  Saifi Tailors · Lahore Atelier
                </span>
                <h1 className="font-display text-[28px] leading-[34px] sm:text-[36px] sm:leading-[42px] lg:text-[48px] lg:leading-[54px] tracking-[-0.5px] text-white text-balance">
                  Tailored for Quiet Distinction
                </h1>
                <p className="font-body text-[14px] leading-[22px] sm:text-[16px] sm:leading-[24px] text-[#FEEDEE] max-w-prose">
                  Custom Shalwar Qameez, structured Waistcoats, Pent Coats, and bridal Sherwanis cut to your exact proportions — with online booking, design photo upload, and live stitching tracking.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row w-full sm:w-auto items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenOrderBuilder()}
                    className="inline-flex items-center justify-center min-h-[46px] rounded-full bg-[#4E051A] text-white px-7 py-3 text-[13px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
                  >
                    Start Custom Order
                  </button>
                  <button
                    type="button"
                    onClick={onOpenTracking}
                    className="inline-flex items-center justify-center min-h-[46px] rounded-full border border-white/70 bg-black/25 text-white px-6 py-3 text-[13px] font-bold uppercase tracking-wider hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap cursor-pointer"
                  >
                    Track Suit Status
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Shop by Category */}
          <section id="shop" className="px-4 sm:px-6 lg:px-10 py-10 border-b border-[#DAC0C2] bg-[#FFF8F7]">
            <div className="max-w-[1280px] mx-auto flex flex-col items-center gap-8">
              <h2 className="font-headline text-[24px] sm:text-[26px] lg:text-[34px] leading-[1.25] text-[#22191A] text-center">
                Shop by Category
              </h2>

              <div className="w-full flex flex-wrap lg:flex-nowrap justify-center gap-x-4 gap-y-7 sm:gap-x-6 sm:gap-y-8">
                {categoryCircles.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory(cat.slug || categoryNameToSlug(cat.name), cat.name)}
                    className="group w-[calc(50%-8px)] sm:w-[calc(33.333%-16px)] lg:w-full lg:flex-1 flex flex-col items-center gap-2 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E051A] rounded-lg p-1.5 cursor-pointer"
                  >
                    <div className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full overflow-hidden border border-[#DAC0C2] bg-white p-1 transition-all duration-200 group-hover:border-[#4E051A] group-hover:-translate-y-0.5">
                      <SafeImage
                        src={cat.imageUrl}
                        alt={cat.name}
                        className="w-full h-full object-cover object-top rounded-full transition-transform duration-300 group-hover:scale-105"
                        fallbackLabel={cat.name}
                      />
                    </div>
                    <span className="font-title text-[14px] sm:text-[15px] font-bold text-[#22191A] group-hover:text-[#4E051A] leading-tight">
                      {cat.name}
                    </span>
                    <span className="font-mono text-[12px] text-[#544244] tabular-nums">
                      From {formatPKR(getLiveBasePrice(cat.name, cat.basePrice))}
                    </span>
                    <span className="text-[11px] font-bold text-[#7D571B] opacity-80 group-hover:opacity-100 group-hover:text-[#4E051A] transition-opacity">
                      Browse Designs
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 4. Collection Feature Banner */}
          <section id="lookbook" className="px-4 sm:px-6 lg:px-10 py-10 bg-[#FFF8F7]">
            <div className="max-w-[1280px] mx-auto rounded-[16px] bg-[#FFF0F1] border border-[#DAC0C2] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-center items-start gap-4">
                <span className="font-label text-[12px] font-bold text-[#7D571B] uppercase tracking-[0.14em]">
                  Upload Reference Design
                </span>
                <h2 className="font-headline text-[24px] sm:text-[26px] lg:text-[32px] leading-[1.2] text-[#22191A] uppercase">
                  The Heritage Archive
                </h2>
                <p className="font-body text-[14px] leading-[22px] text-[#544244] max-w-prose">
                  Share a Pinterest or collar reference photo, select Reshmi Dhaga or Jaali Pancha add-ons, and choose online sizing or &ldquo;Dukaan par naap dein ge&rdquo; for your private fitting.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectCategory('shalwar-qameez', 'Shalwar Qameez')}
                    className="inline-flex items-center justify-center min-h-[44px] rounded-full border border-[#4E051A] text-[#4E051A] bg-white px-6 py-2.5 text-[13px] font-bold uppercase tracking-wider hover:bg-[#FBEAEB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E051A] whitespace-nowrap cursor-pointer"
                  >
                    Explore Designs
                  </button>
                  <button
                    type="button"
                    onClick={onOpenConcierge}
                    className="inline-flex items-center gap-2 min-h-[44px] rounded-full text-[#4E051A] px-3 py-2.5 text-[13px] font-bold hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Ask AI Rates
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 min-h-[260px] sm:min-h-[300px] lg:min-h-[360px] bg-[#FBEAEB] overflow-hidden">
                <SafeImage
                  src={ATELIER_IMAGES.featureBanner}
                  alt="Flat-lay arrangement of folded ivory silk kurta, oxblood waistcoat, espresso leather loafers, and brass watch on travertine stone"
                  className="w-full h-full object-cover object-center"
                  fallbackLabel="The Heritage Archive"
                />
              </div>
            </div>
          </section>

          {/* 5. Value Propositions Strip */}
          <section
            aria-label="Atelier standards"
            className="px-4 sm:px-6 lg:px-10 py-8 border-y border-[#DAC0C2] bg-white"
          >
            <div className="max-w-[1280px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              <div className="flex items-center gap-3.5">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#FFF0F1] text-[#4E051A] shrink-0">
                  <Layers className="w-5 h-5" />
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-[15px] font-bold text-[#22191A]">Custom Reference Cut</span>
                  <span className="font-body text-[13px] text-[#544244]">Upload collar &amp; cuff photos</span>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#FFF0F1] text-[#4E051A] shrink-0">
                  <Ruler className="w-5 h-5" />
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-[15px] font-bold text-[#22191A]">Flexible Measurements</span>
                  <span className="font-body text-[13px] text-[#544244]">Online form or in-store naap</span>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#FFF0F1] text-[#4E051A] shrink-0">
                  <Award className="w-5 h-5" />
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-[15px] font-bold text-[#22191A]">Live Stage Tracking</span>
                  <span className="font-body text-[13px] text-[#544244]">Cutting to Ready status</span>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#FFF0F1] text-[#4E051A] shrink-0">
                  <Truck className="w-5 h-5" />
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-[15px] font-bold text-[#22191A]">Courier Fabric Intake</span>
                  <span className="font-body text-[13px] text-[#544244]">Drop in-person or dispatch</span>
                </div>
              </div>
            </div>
          </section>

          {/* 6. Signature Pieces 5-Column Product Grid */}
          <section id="best-sellers" className="px-4 sm:px-6 lg:px-10 py-10 bg-[#FFF8F7]">
            <div className="max-w-[1280px] mx-auto flex flex-col gap-6 sm:gap-8">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-headline text-[22px] sm:text-[26px] lg:text-[34px] leading-[1.25] text-[#22191A]">
                  Signature Stitching
                </h2>
                <button
                  type="button"
                  onClick={() => onOpenOrderBuilder()}
                  className="inline-flex items-center gap-1.5 font-label text-[13px] font-bold text-[#4E051A] uppercase tracking-wider hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                >
                  <span>Book Custom</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
                {STOREFRONT_BEST_SELLERS.map((item) => {
                  const livePrice = getLiveBasePrice(item.category, item.price);
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => onSelectCategory(categoryNameToSlug(item.category), item.category)}
                      className="group text-left h-full rounded-[12px] bg-white border border-[#DAC0C2] overflow-hidden flex flex-col transition-all hover:border-[#4E051A] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E051A] cursor-pointer"
                    >
                      <div className="aspect-[3/4] w-full bg-[#FFF0F1] overflow-hidden">
                        <SafeImage
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                          fallbackLabel={item.name}
                        />
                      </div>
                      <div className="p-4 flex flex-col justify-between flex-1 gap-2">
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[#7D571B] mb-1">
                            {item.category}
                          </div>
                          <h3 className="font-title text-[15px] font-bold text-[#22191A] group-hover:text-[#4E051A]">
                            {item.name}
                          </h3>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="font-mono text-[13px] text-[#22191A] tabular-nums">
                            {formatPKR(livePrice)}
                          </span>
                          <span className="inline-flex items-center gap-1 font-body text-[12px] text-[#544244] tabular-nums">
                            <Star className="w-3.5 h-3.5 text-[#B88B4A] fill-[#B88B4A]" />
                            {item.rating}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 7. Our Promise Metrics Bar */}
          <section
            id="our-story"
            className="px-6 lg:px-10 py-10 bg-[#FFF0F1] border-t border-[#DAC0C2]"
          >
            <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 flex flex-col gap-2.5">
                <span className="font-label text-[12px] font-bold text-[#7D571B] uppercase tracking-[0.14em]">
                  Our Promise
                </span>
                <h2 className="font-headline text-[24px] leading-[30px] text-[#22191A]">
                  Crafted in Quiet Continuity
                </h2>
                <p className="font-body text-[14px] leading-[22px] text-[#544244] max-w-prose">
                  Under master supervision of {ATELIER_PROFILE.ownerName}, every garment is tagged by rack, drafted to archived body measurements, and quality-pressed before dispatch.
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="flex flex-col gap-1 p-4 rounded-[12px] bg-white border border-[#DAC0C2]">
                  <Scissors className="w-5 h-5 text-[#4E051A] mb-1" />
                  <span className="font-headline text-[24px] text-[#22191A] tabular-nums">12</span>
                  <span className="font-body text-[13px] text-[#544244]">System Modules</span>
                </div>

                <div className="flex flex-col gap-1 p-4 rounded-[12px] bg-white border border-[#DAC0C2]">
                  <Leaf className="w-5 h-5 text-[#4E051A] mb-1" />
                  <span className="font-headline text-[24px] text-[#22191A] tabular-nums">100%</span>
                  <span className="font-body text-[13px] text-[#544244]">Exact Fit Audit</span>
                </div>

                <div className="flex flex-col gap-1 p-4 rounded-[12px] bg-white border border-[#DAC0C2]">
                  <Clock className="w-5 h-5 text-[#4E051A] mb-1" />
                  <span className="font-headline text-[24px] text-[#22191A] tabular-nums">48h</span>
                  <span className="font-body text-[13px] text-[#544244]">Express Option</span>
                </div>

                <div className="flex flex-col gap-1 p-4 rounded-[12px] bg-white border border-[#DAC0C2]">
                  <ShieldCheck className="w-5 h-5 text-[#4E051A] mb-1" />
                  <span className="font-headline text-[24px] text-[#22191A] tabular-nums">24/7</span>
                  <span className="font-body text-[13px] text-[#544244]">AI &amp; Order Status</span>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* 8. Newsletter Strip & 4-Column Footer */}
        <footer className="bg-white border-t border-[#DAC0C2]">
          <div className="border-b border-[#DAC0C2]">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex flex-col gap-1">
              <h3 className="font-headline text-[22px] sm:text-[24px] text-[#22191A]">
                Join the Atelier Ledger
              </h3>
              <p className="font-body text-[14px] text-[#544244]">
                Receive seasonal booking slots, festive broadcasts, and Eid delivery dates.
              </p>
            </div>

            <div className="w-full lg:w-auto flex flex-col gap-2">
              <form
                onSubmit={handleSubscribe}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto"
              >
                <label className="relative flex items-center w-full sm:w-80">
                  <span className="sr-only">Email Address</span>
                  <Mail className="w-4 h-4 absolute left-4 text-[#544244] pointer-events-none" />
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="client@domain.com"
                    inputMode="email"
                    className="w-full min-h-[44px] rounded-full bg-white border border-[#DAC0C2] pl-11 pr-5 py-2.5 text-[14px] text-[#22191A] placeholder:text-[#877274] focus:border-[#4E051A] focus:ring-1 focus:ring-[#4E051A] focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center min-h-[44px] rounded-full bg-[#4E051A] text-white px-7 py-2.5 text-[13px] font-bold uppercase tracking-wider hover:bg-[#6B1D2F] shrink-0 whitespace-nowrap cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
              {subscribedMsg && (
                <p className="text-xs text-[#004425] pl-3">
                  {subscribedMsg} ({newsletterEmails.length} subscribed)
                </p>
              )}
            </div>
            </div>
          </div>

          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex flex-col gap-2.5">
              <h4 className="font-label text-[12px] font-bold text-[#22191A] uppercase tracking-[0.12em]">
                Tailoring
              </h4>
              <ul className="flex flex-col gap-1.5 text-[14px] text-[#544244]">
                <li>
                  <button type="button" onClick={() => onSelectCategory('shalwar-qameez', 'Shalwar Qameez')} className="hover:text-[#4E051A] cursor-pointer">
                    Shalwar Qameez
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onSelectCategory('waistcoat', 'Waistcoat')} className="hover:text-[#4E051A] cursor-pointer">
                    Waistcoats
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onSelectCategory('pent-coat', 'Pent Coat')} className="hover:text-[#4E051A] cursor-pointer">
                    Pent Coats
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onSelectCategory('sherwani', 'Sherwani')} className="hover:text-[#4E051A] cursor-pointer">
                    Sherwanis
                  </button>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-2.5">
              <h4 className="font-label text-[12px] font-bold text-[#22191A] uppercase tracking-[0.12em]">
                Client Services
              </h4>
              <ul className="flex flex-col gap-1.5 text-[14px] text-[#544244]">
                <li>
                  <button type="button" onClick={onOpenTracking} className="hover:text-[#4E051A] cursor-pointer">
                    Public Order Tracking
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenConcierge} className="hover:text-[#4E051A] cursor-pointer">
                    WhatsApp &amp; AI Help
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenOrderBuilder()} className="hover:text-[#4E051A] cursor-pointer">
                    Design Photo Upload
                  </button>
                </li>
                <li>
                  <a href={ATELIER_PROFILE.mapsUrl} target="_blank" rel="noreferrer" className="hover:text-[#4E051A]">
                    Shop Directions
                  </a>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-2.5">
              <h4 className="font-label text-[12px] font-bold text-[#22191A] uppercase tracking-[0.12em]">
                Workshop
              </h4>
              <ul className="flex flex-col gap-1.5 text-[14px] text-[#544244]">
                <li>
                  <button type="button" onClick={onOpenWorkshop} className="hover:text-[#4E051A] cursor-pointer">
                    Admin Dashboard
                  </button>
                </li>
                <li>
                  <span className="text-[#544244]">{ATELIER_PROFILE.ownerName}</span>
                </li>
                <li>
                  <a href={`tel:${ATELIER_PROFILE.phone}`} className="font-mono text-[13px] hover:text-[#4E051A]">
                    {ATELIER_PROFILE.phone}
                  </a>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-2.5">
              <h4 className="font-label text-[12px] font-bold text-[#22191A] uppercase tracking-[0.12em]">
                Visit Us
              </h4>
              <p className="text-[14px] text-[#544244] leading-relaxed">
                {ATELIER_PROFILE.address}
              </p>
              <p className="text-[13px] text-[#544244] leading-relaxed">
                {ATELIER_PROFILE.hours}
              </p>
            </div>
          </div>

          <div className="border-t border-[#DAC0C2] bg-[#FFF8F7]">
            <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-2">
              <span className="font-headline text-[16px] tracking-wider text-[#4E051A]">
                SAIFI TAILORS
              </span>
              <span className="font-body text-[13px] text-[#544244]">
                © 2026 Saifi Tailors · Bespoke Menswear Atelier. All rights reserved.
              </span>
            </div>
          </div>
        </footer>
      </div>

      {/* Floating Cart & WhatsApp AI Concierge Trigger Buttons */}
      <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex items-center gap-2 sm:gap-2.5">
        {cartCount > 0 && (
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open tailoring bag with ${cartCount} items`}
            className="hidden lg:inline-flex items-center gap-2 min-h-[44px] rounded-full bg-[#4E051A] text-white px-5 py-3 text-[13px] font-bold tracking-wide shadow-lg hover:bg-[#6B1D2F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E051A] focus-visible:ring-offset-2 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="font-mono tabular-nums">Cart ({cartCount})</span>
          </button>
        )}
        <button
          type="button"
          onClick={onOpenConcierge}
          aria-label="Open WhatsApp and AI Concierge"
          className="inline-flex items-center justify-center gap-2 min-h-[48px] min-w-[48px] rounded-full bg-[#004425] text-white px-3.5 sm:px-5 py-3 text-[13px] font-bold tracking-wide shadow-lg hover:bg-[#002C16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E051A] focus-visible:ring-offset-2 cursor-pointer"
        >
          <MessageCircle className="w-5 h-5 sm:w-4 sm:h-4" />
          <span className="hidden sm:inline">AI Concierge</span>
        </button>
      </div>
    </div>
  );
}
