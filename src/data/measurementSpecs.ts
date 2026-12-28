export type GarmentDiagramKey =
  | 'shalwar-qameez'
  | 'waistcoat'
  | 'pent-coat'
  | 'sherwani'
  | 'dress-shirt';

export type FitPreference = 'Slim' | 'Regular' | 'Loose';

export interface MeasurementFieldSpec {
  key: string;
  label: string;
  placeholder: string;
  tip: string;
}

export interface CategoryMeasurementSpec {
  slug: GarmentDiagramKey;
  displayName: string;
  fields: MeasurementFieldSpec[];
}

export const CATEGORY_MEASUREMENT_SPECS: Record<GarmentDiagramKey, CategoryMeasurementSpec> = {
  'shalwar-qameez': {
    slug: 'shalwar-qameez',
    displayName: 'Shalwar Qameez',
    fields: [
      { key: 'length', label: 'Qameez Length', placeholder: '42', tip: 'Measure from the base of the collar straight down to the desired hem.' },
      { key: 'shoulder', label: 'Shoulder (Teera)', placeholder: '18.5', tip: 'Measure across the upper back from one shoulder seam edge to the other.' },
      { key: 'chest', label: 'Chest', placeholder: '40', tip: 'Wrap tape comfortably around the fullest part of the chest under the arms.' },
      { key: 'waist', label: 'Waist', placeholder: '35', tip: 'Measure around the natural waist where the qameez slightly tapers.' },
      { key: 'sleeve', label: 'Sleeve', placeholder: '24.5', tip: 'Measure from the shoulder seam edge down the outer arm to the wrist bone.' },
      { key: 'neck', label: 'Collar/Neck', placeholder: '16', tip: 'Measure snugly around the base of the neck with one finger ease.' },
      { key: 'armhole', label: 'Armhole', placeholder: '19.5', tip: 'Measure straight up and around the shoulder joint under the armpit.' },
      { key: 'daman', label: 'Daman', placeholder: '22', tip: 'Measure flat across the bottom width of the qameez front hem.' },
      { key: 'trouserLength', label: 'Shalwar Length', placeholder: '40', tip: 'Measure from the waistband top down to the ankle bottom edge.' },
      { key: 'pancha', label: 'Bottom/Pancha', placeholder: '8', tip: 'Measure flat across the desired ankle opening width of the shalwar.' },
    ],
  },
  waistcoat: {
    slug: 'waistcoat',
    displayName: 'Waistcoat',
    fields: [
      { key: 'length', label: 'Waistcoat Length', placeholder: '26.5', tip: 'Measure from the shoulder next to collar straight down past the belt line.' },
      { key: 'shoulder', label: 'Shoulder', placeholder: '17.5', tip: 'Measure straight across the upper back between both shoulder seams.' },
      { key: 'chest', label: 'Chest', placeholder: '40', tip: 'Measure horizontally around the fullest chest area over a shirt.' },
      { key: 'waist', label: 'Waist', placeholder: '35', tip: 'Measure around the natural midsection for a crisp buttoned taper.' },
      { key: 'neck', label: 'Neck/Collar', placeholder: '16', tip: 'Measure comfortably around the base of the neck for a clean ban fit.' },
      { key: 'armhole', label: 'Armhole', placeholder: '19', tip: 'Measure smoothly around the shoulder opening so the vest layers cleanly.' },
    ],
  },
  'pent-coat': {
    slug: 'pent-coat',
    displayName: 'Pent Coat',
    fields: [
      { key: 'length', label: 'Coat Length', placeholder: '29.5', tip: 'Measure down the center back from below the collar to just cover the seat.' },
      { key: 'shoulder', label: 'Shoulder', placeholder: '18', tip: 'Measure across the back between the outermost jacket shoulder points.' },
      { key: 'chest', label: 'Chest', placeholder: '40', tip: 'Measure around the fullest chest with arms relaxed at your sides.' },
      { key: 'waist', label: 'Waist', placeholder: '34.5', tip: 'Measure at the jacket button stance around the natural midsection.' },
      { key: 'sleeve', label: 'Sleeve', placeholder: '25', tip: 'Measure from shoulder tip down to just above the thumb joint.' },
      { key: 'hip', label: 'Hip', placeholder: '41', tip: 'Measure horizontally around the fullest part of the hips and seat.' },
      { key: 'trouserLength', label: 'Trouser Length', placeholder: '40', tip: 'Measure along the outseam from waistband top to shoe heel break.' },
      { key: 'trouserWaist', label: 'Trouser Waist', placeholder: '34', tip: 'Measure around the exact waist line where you normally wear trousers.' },
      { key: 'thigh', label: 'Thigh', placeholder: '24', tip: 'Measure cleanly around the fullest upper part of the thigh.' },
      { key: 'bottom', label: 'Bottom', placeholder: '7.5', tip: 'Measure flat across the desired trouser ankle cuff opening.' },
    ],
  },
  sherwani: {
    slug: 'sherwani',
    displayName: 'Sherwani',
    fields: [
      { key: 'length', label: 'Sherwani Length', placeholder: '41', tip: 'Measure from the collar base straight down to just above or at the knee.' },
      { key: 'shoulder', label: 'Shoulder', placeholder: '18.5', tip: 'Measure across the upper back over a light kurta between shoulder tips.' },
      { key: 'chest', label: 'Chest', placeholder: '41', tip: 'Measure around the fullest chest allowing slight room over an inner kurta.' },
      { key: 'waist', label: 'Waist', placeholder: '35.5', tip: 'Measure around the midsection for a structured regal waist taper.' },
      { key: 'sleeve', label: 'Sleeve', placeholder: '25', tip: 'Measure from shoulder seam down to the wrist bone with arm slightly bent.' },
      { key: 'neck', label: 'Neck/Collar', placeholder: '16.5', tip: 'Measure comfortably around the neck for a structured standing collar.' },
      { key: 'hip', label: 'Hip', placeholder: '42', tip: 'Measure around the fullest hip area so the lower front panels hang smooth.' },
      { key: 'armhole', label: 'Armhole', placeholder: '20', tip: 'Measure around the arm opening with easy layering room over innerwear.' },
    ],
  },
  'dress-shirt': {
    slug: 'dress-shirt',
    displayName: 'Dress Shirt',
    fields: [
      { key: 'length', label: 'Shirt Length', placeholder: '29.5', tip: 'Measure from the base of the collar down to mid-seat for a clean tuck.' },
      { key: 'shoulder', label: 'Shoulder', placeholder: '18', tip: 'Measure straight across the back yoke from shoulder seam to seam.' },
      { key: 'chest', label: 'Chest', placeholder: '40', tip: 'Measure horizontally across the fullest part of the chest under arms.' },
      { key: 'waist', label: 'Waist', placeholder: '34.5', tip: 'Measure around the narrowest point of the torso.' },
      { key: 'sleeve', label: 'Sleeve', placeholder: '25', tip: 'Measure from shoulder seam down the outer arm to the wrist crease.' },
      { key: 'neck', label: 'Collar/Neck', placeholder: '15.5', tip: 'Measure around the neck base allowing one comfortable finger inside.' },
      { key: 'cuff', label: 'Cuff', placeholder: '9', tip: 'Measure around your wrist (plus extra room if you wear a wristwatch).' },
    ],
  },
};

export function getMeasurementSpecForCategory(categoryName: string): CategoryMeasurementSpec {
  const normalized = categoryName.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
  if (normalized in CATEGORY_MEASUREMENT_SPECS) {
    return CATEGORY_MEASUREMENT_SPECS[normalized as GarmentDiagramKey];
  }
  if (normalized.includes('waistcoat')) return CATEGORY_MEASUREMENT_SPECS.waistcoat;
  if (normalized.includes('pent') || normalized.includes('coat') || normalized.includes('suit')) {
    return CATEGORY_MEASUREMENT_SPECS['pent-coat'];
  }
  if (normalized.includes('sherwani') || normalized.includes('achkan')) {
    return CATEGORY_MEASUREMENT_SPECS.sherwani;
  }
  if (normalized.includes('shirt')) return CATEGORY_MEASUREMENT_SPECS['dress-shirt'];
  return CATEGORY_MEASUREMENT_SPECS['shalwar-qameez'];
}

export function formatMeasurementSummary(
  spec: CategoryMeasurementSpec,
  values: Record<string, string | undefined>,
  fitPreference: FitPreference
): string {
  const filled = spec.fields
    .filter((f) => values[f.key]?.trim())
    .map((f) => `${f.label}: ${values[f.key]!.trim()}"`);
  return [`Fit: ${fitPreference}`, ...filled].join(' · ');
}
