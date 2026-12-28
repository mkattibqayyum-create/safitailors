import type {
  CartItem,
  CategoryStyleOptions,
  DesignStyleTag,
  GarmentDesign,
  OrderItemAddOn,
  StyleAddOnSelection,
} from '../types/tailor';

export function categoryNameToSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function resolveCategorySlugFromPath(pathname: string, knownSlugs: string[]): string | null {
  const match = pathname.match(/^\/designs\/([^/?#]+)/i);
  if (!match) return null;
  const candidate = decodeURIComponent(match[1]).toLowerCase();
  return knownSlugs.includes(candidate) ? candidate : null;
}

export function filterDesigns(
  designs: GarmentDesign[],
  categorySlug: string,
  styleFilter: 'All' | DesignStyleTag
): GarmentDesign[] {
  return designs.filter((d) => {
    if (d.categorySlug !== categorySlug) return false;
    if (styleFilter === 'All') return true;
    return d.styleTag === styleFilter;
  });
}

export function validateDesignImageFile(file: { type: string; size: number; name?: string }): {
  ok: boolean;
  error?: string;
} {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  const normalizedType = (file.type || '').toLowerCase();
  const extOk = file.name ? /\.(jpe?g|png)$/i.test(file.name) : false;

  if (!allowedTypes.includes(normalizedType) && !extOk) {
    return { ok: false, error: 'Please upload a JPG or PNG image file.' };
  }
  if (file.size <= 0) {
    return { ok: false, error: 'The selected image file is empty.' };
  }
  if (file.size > 2_000_000) {
    return { ok: false, error: 'Reference image must be 2 MB or smaller.' };
  }
  return { ok: true };
}

export function calculateStyleOptionsSurcharge(
  options: CategoryStyleOptions,
  selection: Pick<StyleAddOnSelection, 'collar' | 'cuff' | 'fit' | 'buttonsLining'>
): number {
  const lookup = (list: { label: string; priceDelta: number }[], label: string) =>
    list.find((opt) => opt.label === label)?.priceDelta ?? 0;

  return (
    lookup(options.collar, selection.collar) +
    lookup(options.cuff, selection.cuff) +
    lookup(options.fit, selection.fit) +
    lookup(options.buttonsLining, selection.buttonsLining)
  );
}

export function calculateCustomizedGarmentPrice(params: {
  basePrice: number;
  designSurcharge: number;
  styleOptionsSurcharge: number;
  modifiers: OrderItemAddOn[];
}): {
  basePrice: number;
  designSurcharge: number;
  styleOptionsSurcharge: number;
  addOnsTotal: number;
  totalPrice: number;
} {
  const basePrice = Math.max(0, Math.round(params.basePrice));
  const designSurcharge = Math.max(0, Math.round(params.designSurcharge));
  const styleOptionsSurcharge = Math.max(0, Math.round(params.styleOptionsSurcharge));
  const addOnsTotal = params.modifiers.reduce((sum, m) => sum + Math.max(0, Math.round(m.price)), 0);
  return {
    basePrice,
    designSurcharge,
    styleOptionsSurcharge,
    addOnsTotal,
    totalPrice: basePrice + designSurcharge + styleOptionsSurcharge + addOnsTotal,
  };
}

export function calculateCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.totalPrice * Math.max(1, item.quantity), 0);
}

export function countCartUnits(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + Math.max(1, item.quantity), 0);
}

export function formatStyleSummary(selection: StyleAddOnSelection): string {
  const parts = [
    selection.collar && `Collar: ${selection.collar}`,
    selection.cuff && `Cuff: ${selection.cuff}`,
    selection.fit && `Fit: ${selection.fit}`,
    selection.buttonsLining && `Trim: ${selection.buttonsLining}`,
  ].filter(Boolean);
  return parts.join(' · ');
}
