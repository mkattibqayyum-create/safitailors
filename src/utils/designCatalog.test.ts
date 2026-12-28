import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartSubtotal,
  calculateCustomizedGarmentPrice,
  calculateStyleOptionsSurcharge,
  categoryNameToSlug,
  countCartUnits,
  filterDesigns,
  formatStyleSummary,
  resolveCategorySlugFromPath,
  validateDesignImageFile,
} from './designCatalog';
import type { CartItem, CategoryStyleOptions, GarmentDesign } from '../types/tailor';

const SAMPLE_DESIGNS: GarmentDesign[] = [
  {
    id: 'd1',
    categorySlug: 'waistcoat',
    categoryName: 'Waistcoat',
    name: 'Classic Bandhgala',
    styleTag: 'Classic',
    shortDescription: 'Traditional structured waistcoat',
    fabricRecommendation: 'Wool blend',
    defaultCollar: 'Mandarin Ban',
    defaultCuff: 'Sleeveless Bound',
    defaultFit: 'Tailored Fit',
    defaultButtonsLining: 'Horn Buttons',
    designSurcharge: 0,
    imageUrl: '/test.jpg',
  },
  {
    id: 'd2',
    categorySlug: 'waistcoat',
    categoryName: 'Waistcoat',
    name: 'Royal Jamawar',
    styleTag: 'Wedding',
    shortDescription: 'Ceremonial brocade cut',
    fabricRecommendation: 'Jamawar',
    defaultCollar: 'Embroidered Ban',
    defaultCuff: 'Sleeveless Piped',
    defaultFit: 'Structured Fit',
    defaultButtonsLining: 'Antique Brass',
    designSurcharge: 800,
    imageUrl: '/test2.jpg',
  },
  {
    id: 'd3',
    categorySlug: 'pent-coat',
    categoryName: 'Pent Coat',
    name: 'Navy Three-Piece',
    styleTag: 'Modern',
    shortDescription: 'Contemporary tapered suit',
    fabricRecommendation: 'Super 120s',
    defaultCollar: 'Peak Lapel',
    defaultCuff: 'Surgeon Cuffs',
    defaultFit: 'Slim Fit',
    defaultButtonsLining: 'Bemberg Silk',
    designSurcharge: 1500,
    imageUrl: '/test3.jpg',
  },
];

const SAMPLE_STYLE_OPTIONS: CategoryStyleOptions = {
  collar: [
    { label: 'Mandarin Ban', detail: 'Standard', priceDelta: 0 },
    { label: 'Embroidered Ban', detail: 'Thread work', priceDelta: 450 },
  ],
  cuff: [
    { label: 'Sleeveless Bound', detail: 'Clean armhole', priceDelta: 0 },
    { label: 'Sleeveless Piped', detail: 'Contrast piping', priceDelta: 250 },
  ],
  fit: [
    { label: 'Tailored Fit', detail: 'Balanced', priceDelta: 0 },
    { label: 'Slim Fit', detail: 'Tapered', priceDelta: 0 },
  ],
  buttonsLining: [
    { label: 'Horn Buttons', detail: 'Matte horn', priceDelta: 0 },
    { label: 'Antique Brass', detail: 'Brushed brass', priceDelta: 500 },
  ],
};

test('categoryNameToSlug and resolveCategorySlugFromPath handle valid and invalid paths', () => {
  assert.equal(categoryNameToSlug('Shalwar Qameez'), 'shalwar-qameez');
  assert.equal(categoryNameToSlug('Pent Coat'), 'pent-coat');
  const known = ['shalwar-qameez', 'waistcoat', 'pent-coat', 'sherwani', 'dress-shirt'];
  assert.equal(resolveCategorySlugFromPath('/designs/waistcoat', known), 'waistcoat');
  assert.equal(resolveCategorySlugFromPath('/designs/unknown', known), null);
  assert.equal(resolveCategorySlugFromPath('/', known), null);
});

test('filterDesigns filters strictly by category and style tab', () => {
  assert.equal(filterDesigns(SAMPLE_DESIGNS, 'waistcoat', 'All').length, 2);
  assert.equal(filterDesigns(SAMPLE_DESIGNS, 'waistcoat', 'Classic')[0]?.id, 'd1');
  assert.equal(filterDesigns(SAMPLE_DESIGNS, 'waistcoat', 'Wedding')[0]?.id, 'd2');
  assert.equal(filterDesigns(SAMPLE_DESIGNS, 'waistcoat', 'Modern').length, 0);
  assert.equal(filterDesigns(SAMPLE_DESIGNS, 'pent-coat', 'Modern')[0]?.id, 'd3');
});

test('validateDesignImageFile accepts JPG/PNG under 2MB and rejects others', () => {
  assert.equal(validateDesignImageFile({ type: 'image/jpeg', size: 120_000, name: 'ref.jpg' }).ok, true);
  assert.equal(validateDesignImageFile({ type: 'image/png', size: 500_000, name: 'collar.png' }).ok, true);
  assert.equal(validateDesignImageFile({ type: 'application/pdf', size: 100_000, name: 'spec.pdf' }).ok, false);
  assert.equal(validateDesignImageFile({ type: 'image/jpeg', size: 3_000_000, name: 'huge.jpg' }).ok, false);
  assert.equal(validateDesignImageFile({ type: 'image/png', size: 0, name: 'empty.png' }).ok, false);
});

test('calculateStyleOptionsSurcharge and calculateCustomizedGarmentPrice sum accurately', () => {
  const surcharge = calculateStyleOptionsSurcharge(SAMPLE_STYLE_OPTIONS, {
    collar: 'Embroidered Ban',
    cuff: 'Sleeveless Piped',
    fit: 'Slim Fit',
    buttonsLining: 'Antique Brass',
  });
  assert.equal(surcharge, 1200);

  const total = calculateCustomizedGarmentPrice({
    basePrice: 4500,
    designSurcharge: 800,
    styleOptionsSurcharge: surcharge,
    modifiers: [{ id: 'm1', name: 'Silk Piping', price: 450, karigarPayout: 200 }],
  });
  assert.equal(total.totalPrice, 6950);
});

test('calculateCartSubtotal, countCartUnits, and formatStyleSummary compute cleanly', () => {
  const cart: CartItem[] = [
    {
      id: 'c1',
      categorySlug: 'waistcoat',
      categoryName: 'Waistcoat',
      designId: 'd1',
      designName: 'Classic Bandhgala',
      styleTag: 'Classic',
      isCustomUpload: false,
      styleAddOns: {
        collar: 'Mandarin Ban',
        cuff: 'Sleeveless Bound',
        fit: 'Tailored Fit',
        buttonsLining: 'Horn Buttons',
        extraModifierIds: [],
      },
      selectedModifiers: [],
      fabricOrigin: 'in-person',
      fabricColor: 'Black',
      measurementMode: 'dukaan',
      dueDate: '2027-01-10',
      basePrice: 4500,
      designSurcharge: 0,
      styleOptionsSurcharge: 0,
      addOnsTotal: 0,
      totalPrice: 4500,
      quantity: 2,
    },
    {
      id: 'c2',
      categorySlug: 'dress-shirt',
      categoryName: 'Dress Shirt',
      designId: null,
      designName: 'Custom Uploaded Design',
      styleTag: 'Custom Upload',
      isCustomUpload: true,
      styleAddOns: {
        collar: 'Spread Collar',
        cuff: 'French Cuff',
        fit: 'Slim Fit',
        buttonsLining: 'Mother of Pearl',
        extraModifierIds: [],
      },
      selectedModifiers: [],
      fabricOrigin: 'atelier',
      fabricColor: 'White',
      measurementMode: 'online',
      dueDate: '2027-01-10',
      basePrice: 2200,
      designSurcharge: 0,
      styleOptionsSurcharge: 350,
      addOnsTotal: 0,
      totalPrice: 2550,
      quantity: 1,
    },
  ];
  assert.equal(calculateCartSubtotal(cart), 11550);
  assert.equal(countCartUnits(cart), 3);
  assert.match(formatStyleSummary(cart[0].styleAddOns), /Collar: Mandarin Ban/);
});
