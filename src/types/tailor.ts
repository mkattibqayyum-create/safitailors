export type OrderStage =
  | 'Pending Approval'
  | 'Received'
  | 'Cutting'
  | 'Stitching'
  | 'Pressing/QC'
  | 'Ready'
  | 'Delivered';

export type OrderSource = 'online' | 'instore';
export type FabricOrigin = 'in-person' | 'courier' | 'atelier';
export type MeasurementMode = 'online' | 'dukaan';

export interface MeasurementSet {
  id: string;
  customerId: string;
  garmentCategory: string;
  neck: number;
  chest: number;
  waist: number;
  shoulder: number;
  sleeve: number;
  length: number;
  trouserLength?: number;
  trouserWaist?: number;
  pancha?: number;
  collarType?: string;
  cuffStyle?: string;
  notes?: string;
  recordedAt: string;
  recordedBy: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  headCustomerId?: string;
  relationToHead?: string;
  joinedDate: string;
  notes?: string;
  measurements: MeasurementSet[];
}

export interface RateItem {
  id: string;
  name: string;
  type: 'base' | 'addon' | 'karigar';
  category?: string;
  price: number;
  karigarPayout: number;
  description?: string;
  updatedAt: string;
}

export interface OrderItemAddOn {
  id: string;
  name: string;
  price: number;
  karigarPayout: number;
}

export interface OrderRecord {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  garmentType: string;
  status: OrderStage;
  source: OrderSource;
  fabricOrigin: FabricOrigin;
  measurementMode: MeasurementMode;
  onlineMeasurements?: {
    neck?: string;
    chest?: string;
    waist?: string;
    shoulder?: string;
    sleeve?: string;
    length?: string;
    armhole?: string;
    daman?: string;
    trouserLength?: string;
    trouserWaist?: string;
    pancha?: string;
    hip?: string;
    thigh?: string;
    bottom?: string;
    cuff?: string;
    fitPreference?: 'Slim' | 'Regular' | 'Loose';
    tailoringNotes?: string;
    [key: string]: string | undefined;
  };
  addOns: OrderItemAddOn[];
  referencePhotoUrl?: string;
  referenceNotes?: string;
  fabricTagPhotoUrl?: string;
  fabricColor: string;
  fabricMeters: number;
  fabricRack: string;
  dueDate: string;
  isUrgent: boolean;
  basePrice: number;
  addOnsTotal: number;
  discount: number;
  totalCost: number;
  amountPaid: number;
  karigarId?: string;
  karigarPaid: boolean;
  karigarPayoutAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface KarigarRecord {
  id: string;
  name: string;
  specialty: string;
  phone: string;
  baseSuitRate: number;
  advanceTaken: number;
  lastPaidDate?: string;
  pendingAdvanceRequest?: number;
}

export interface InventoryRecord {
  id: string;
  name: string;
  sku: string;
  unit: string;
  quantity: number;
  reorderThreshold: number;
  unitCost: number;
  updatedAt: string;
}

export type ExpenseCategory =
  | 'Utilities'
  | 'Refreshments'
  | 'Repairs'
  | 'Rent'
  | 'Supplies'
  | 'Misc';

export interface ExpenseRecord {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  referenceNote: string;
  date: string;
}

export interface CategoryTemplate {
  id: string;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  karigarRate: number;
  isDefault: boolean;
  fields: string[];
  imageUrl?: string;
}

export interface BroadcastRecord {
  id: string;
  title: string;
  message: string;
  audienceCount: number;
  sentAt: string;
  channel: 'WhatsApp Broadcast';
}

export interface WorkshopActivity {
  id: string;
  text: string;
  timestamp: string;
  type: 'order' | 'customer' | 'status' | 'payroll' | 'inventory' | 'expense';
}

export type DesignStyleTag = 'Classic' | 'Modern' | 'Wedding';

export interface GarmentDesign {
  id: string;
  categorySlug: string;
  categoryName: string;
  name: string;
  styleTag: DesignStyleTag;
  shortDescription: string;
  fabricRecommendation: string;
  defaultCollar: string;
  defaultCuff: string;
  defaultFit: string;
  defaultButtonsLining: string;
  designSurcharge: number;
  imageUrl: string;
  imagePosition?: 'center' | 'top' | 'bottom';
  accentTone?: string;
}

export interface CustomDesignUpload {
  imageDataUrl: string;
  fileName: string;
  notes: string;
}

export interface StyleOption {
  label: string;
  detail: string;
  priceDelta: number;
}

export interface CategoryStyleOptions {
  collar: StyleOption[];
  cuff: StyleOption[];
  fit: StyleOption[];
  buttonsLining: StyleOption[];
}

export interface StyleAddOnSelection {
  collar: string;
  cuff: string;
  fit: string;
  buttonsLining: string;
  extraModifierIds: string[];
}

export interface CartItem {
  id: string;
  categorySlug: string;
  categoryName: string;
  designId: string | null;
  designName: string;
  styleTag: DesignStyleTag | 'Custom Upload';
  isCustomUpload: boolean;
  referencePhotoUrl?: string;
  referenceNotes?: string;
  styleAddOns: StyleAddOnSelection;
  selectedModifiers: OrderItemAddOn[];
  fabricOrigin: FabricOrigin;
  fabricColor: string;
  measurementMode: MeasurementMode;
  onlineMeasurements?: OrderRecord['onlineMeasurements'];
  dueDate: string;
  basePrice: number;
  designSurcharge: number;
  styleOptionsSurcharge: number;
  addOnsTotal: number;
  totalPrice: number;
  quantity: number;
}

