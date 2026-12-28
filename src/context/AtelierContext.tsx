import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isVerifiedAdminEmail,
  OperationType,
  signInWithGooglePopup,
  signOutUser,
  testConnection,
} from '../lib/firebase';
import {
  SEED_ACTIVITIES,
  SEED_BROADCASTS,
  SEED_CATEGORIES,
  SEED_CUSTOMERS,
  SEED_EXPENSES,
  SEED_INVENTORY,
  SEED_KARIGARS,
  SEED_ORDERS,
  SEED_RATES,
} from '../data/seedData';
import type {
  BroadcastRecord,
  CategoryTemplate,
  CustomerRecord,
  ExpenseRecord,
  InventoryRecord,
  KarigarRecord,
  MeasurementSet,
  OrderItemAddOn,
  OrderRecord,
  OrderStage,
  RateItem,
  WorkshopActivity,
} from '../types/tailor';
import {
  calculateKarigarPieceEarnings,
  calculateOrderTotals,
  generateNextOrderId,
} from '../utils/tailorMath';

const STORAGE_KEY = 'saifi_tailors_state_v2';

interface PersistedState {
  customers: CustomerRecord[];
  orders: OrderRecord[];
  karigars: KarigarRecord[];
  inventory: InventoryRecord[];
  rates: RateItem[];
  expenses: ExpenseRecord[];
  categories: CategoryTemplate[];
  broadcasts: BroadcastRecord[];
  activities: WorkshopActivity[];
  newsletterEmails: string[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.orders) && Array.isArray(parsed.rates)) {
        const seedImageById = new Map(SEED_CATEGORIES.map((c) => [c.id, c.imageUrl]));
        const reconciledCategories = (parsed.categories ?? SEED_CATEGORIES).map((cat) =>
          cat.id === 'cat-ds' ? { ...cat, imageUrl: seedImageById.get('cat-ds') ?? cat.imageUrl } : cat
        );
        return {
          customers: parsed.customers ?? SEED_CUSTOMERS,
          orders: parsed.orders,
          karigars: parsed.karigars ?? SEED_KARIGARS,
          inventory: parsed.inventory ?? SEED_INVENTORY,
          rates: parsed.rates,
          expenses: parsed.expenses ?? SEED_EXPENSES,
          categories: reconciledCategories,
          broadcasts: parsed.broadcasts ?? SEED_BROADCASTS,
          activities: parsed.activities ?? SEED_ACTIVITIES,
          newsletterEmails: parsed.newsletterEmails ?? [],
        };
      }
    }
  } catch {
    // Fallback cleanly to deterministic seed state
  }
  return {
    customers: SEED_CUSTOMERS,
    orders: SEED_ORDERS,
    karigars: SEED_KARIGARS,
    inventory: SEED_INVENTORY,
    rates: SEED_RATES,
    expenses: SEED_EXPENSES,
    categories: SEED_CATEGORIES,
    broadcasts: SEED_BROADCASTS,
    activities: SEED_ACTIVITIES,
    newsletterEmails: [],
  };
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  garmentType: string;
  source: 'online' | 'instore';
  fabricOrigin: 'in-person' | 'courier' | 'atelier';
  measurementMode: 'online' | 'dukaan';
  onlineMeasurements?: OrderRecord['onlineMeasurements'];
  addOns: OrderItemAddOn[];
  referencePhotoUrl?: string;
  referenceNotes?: string;
  fabricColor?: string;
  fabricMeters?: number;
  fabricRack?: string;
  dueDate: string;
  discount?: number;
  amountPaid?: number;
  karigarId?: string;
  status?: OrderStage;
}

interface AtelierContextValue extends PersistedState {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  cloudSyncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  signInAdmin: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  syncWorkspaceToCloud: () => Promise<string>;
  pullPublicRatesFromCloud: () => Promise<void>;
  createOrder: (input: CreateOrderInput) => OrderRecord;
  updateOrderStage: (orderId: string, stage: OrderStage) => void;
  updateOrderDetails: (orderId: string, patch: Partial<OrderRecord>) => void;
  acceptOnlineOrder: (orderId: string) => void;
  rejectOnlineOrder: (orderId: string) => void;
  addCustomer: (data: Omit<CustomerRecord, 'id' | 'joinedDate' | 'measurements'>) => CustomerRecord;
  addMeasurementSnapshot: (customerId: string, snapshot: Omit<MeasurementSet, 'id' | 'customerId' | 'recordedAt'>) => void;
  updateInventoryQty: (itemId: string, nextQty: number) => void;
  addInventoryItem: (item: Omit<InventoryRecord, 'id' | 'updatedAt'>) => void;
  updateRate: (rateId: string, price: number, karigarPayout: number) => void;
  addRateItem: (item: Omit<RateItem, 'id' | 'updatedAt'>) => void;
  addExpense: (exp: Omit<ExpenseRecord, 'id'>) => void;
  addCategory: (cat: Omit<CategoryTemplate, 'id' | 'slug' | 'isDefault'>) => void;
  deleteCategory: (categoryId: string) => { ok: boolean; error?: string };
  addKarigarAdvance: (karigarId: string, amount: number) => void;
  markKarigarPaid: (karigarId: string) => void;
  createBroadcast: (title: string, message: string) => void;
  subscribeNewsletter: (email: string) => void;
  resetDemoData: () => void;
}

const AtelierContext = createContext<AtelierContextValue | null>(null);

export function AtelierProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');

  const isAdmin = isVerifiedAdminEmail(user?.email, user?.emailVerified);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  const appendActivity = (text: string, type: WorkshopActivity['type']): WorkshopActivity => ({
    id: `ACT-${Date.now()}-${Math.floor(Math.random() * 100)}`,
    text,
    timestamp: 'Just now',
    type,
  });

  const pushPublicOrderProjection = async (order: OrderRecord) => {
    if (!isAdmin) return;
    try {
      const remaining = Math.max(0, order.totalCost - order.amountPaid);
      await setDoc(doc(db, 'publicOrderStatus', order.id), {
        orderId: order.id,
        garmentType: order.garmentType,
        status: order.status,
        dueDate: order.dueDate,
        totalCost: order.totalCost,
        amountPaid: order.amountPaid,
        remainingBalance: remaining,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `publicOrderStatus/${order.id}`);
    }
  };

  const createOrder = (input: CreateOrderInput): OrderRecord => {
    const matchedRate = state.rates.find(
      (r) => r.type === 'base' && r.name.toLowerCase() === input.garmentType.toLowerCase()
    );
    const basePrice = matchedRate?.price ?? 2800;
    const baseKarigar = matchedRate?.karigarPayout ?? 1100;
    const totals = calculateOrderTotals({
      basePrice,
      addOns: input.addOns,
      discount: input.discount ?? 0,
      amountPaid: input.amountPaid ?? 0,
    });
    const karigarPayoutAmount = calculateKarigarPieceEarnings({
      baseStitchingRate: baseKarigar,
      addOns: input.addOns,
    });
    const id = generateNextOrderId(state.orders);
    const nowDate = new Date().toISOString().slice(0, 10);

    const existingCustomer = state.customers.find(
      (c) => c.phone.replace(/\D/g, '').slice(-9) === input.customerPhone.replace(/\D/g, '').slice(-9) &&
        input.customerPhone.replace(/\D/g, '').length >= 7
    );
    const customerId = existingCustomer?.id ?? `CUST-${101 + state.customers.length + 1}`;
    const newOrder: OrderRecord = {
      id,
      customerId,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      garmentType: input.garmentType,
      status: input.status ?? (input.source === 'online' ? 'Pending Approval' : 'Received'),
      source: input.source,
      fabricOrigin: input.fabricOrigin,
      measurementMode: input.measurementMode,
      onlineMeasurements: input.onlineMeasurements,
      addOns: input.addOns,
      referencePhotoUrl: input.referencePhotoUrl?.trim() || undefined,
      referenceNotes: input.referenceNotes?.trim() || undefined,
      fabricColor: input.fabricColor?.trim() || 'To be tagged',
      fabricMeters: input.fabricMeters ?? 4,
      fabricRack: input.fabricRack?.trim() || (input.source === 'online' ? 'Intake' : 'Rack A-1'),
      dueDate: input.dueDate,
      isUrgent: input.addOns.some((a) => a.name.toLowerCase().includes('express')),
      basePrice: totals.basePrice,
      addOnsTotal: totals.addOnsTotal,
      discount: totals.discount,
      totalCost: totals.totalCost,
      amountPaid: totals.amountPaid,
      karigarId: input.karigarId,
      karigarPaid: false,
      karigarPayoutAmount,
      createdAt: nowDate,
      updatedAt: nowDate,
    };

    setState((prev) => {
      const nextCustomers = existingCustomer
        ? prev.customers
        : [
            {
              id: customerId,
              name: input.customerName.trim(),
              phone: input.customerPhone.trim(),
              email: input.customerEmail?.trim() || undefined,
              joinedDate: nowDate,
              notes: input.source === 'online' ? 'Created via Online Storefront booking' : 'Walk-in client',
              measurements: [],
            },
            ...prev.customers,
          ];
      return {
        ...prev,
        customers: nextCustomers,
        orders: [newOrder, ...prev.orders],
        activities: [
          appendActivity(
            `${input.source === 'online' ? 'Online booking' : 'In-store order'} ${id} created for ${newOrder.customerName} (${newOrder.garmentType})`,
            'order'
          ),
          ...prev.activities.slice(0, 19),
        ],
      };
    });

    if (user && user.emailVerified) {
      if (isAdmin) {
        void setDoc(doc(db, 'orders', newOrder.id), {
          orderId: newOrder.id,
          userId: user.uid,
          customerId: newOrder.customerId,
          customerName: newOrder.customerName,
          garmentType: newOrder.garmentType,
          status: newOrder.status,
          source: newOrder.source,
          fabricOrigin: newOrder.fabricOrigin,
          measurementMode: newOrder.measurementMode,
          fabricRack: newOrder.fabricRack,
          fabricMeters: newOrder.fabricMeters,
          fabricColor: newOrder.fabricColor,
          dueDate: newOrder.dueDate,
          totalCost: newOrder.totalCost,
          discount: newOrder.discount,
          amountPaid: newOrder.amountPaid,
          notes: newOrder.referenceNotes ?? '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
          .then(() => pushPublicOrderProjection(newOrder))
          .catch((err) => handleFirestoreError(err, OperationType.CREATE, `orders/${newOrder.id}`));
      } else if (newOrder.source === 'online' && newOrder.status === 'Pending Approval') {
        void setDoc(doc(db, 'orders', newOrder.id), {
          orderId: newOrder.id,
          userId: user.uid,
          customerId: newOrder.customerId,
          customerName: newOrder.customerName,
          garmentType: newOrder.garmentType,
          status: 'Pending Approval',
          source: 'online',
          fabricOrigin: newOrder.fabricOrigin,
          measurementMode: newOrder.measurementMode,
          dueDate: newOrder.dueDate,
          totalCost: newOrder.totalCost,
          discount: newOrder.discount,
          amountPaid: newOrder.amountPaid,
          notes: newOrder.referenceNotes ?? '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `orders/${newOrder.id}`));
      }
    }

    return newOrder;
  };

  const updateOrderStage = (orderId: string, stage: OrderStage) => {
    const nowDate = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: stage, updatedAt: nowDate } : o
      ),
      activities: [
        appendActivity(`Order ${orderId} moved to ${stage}`, 'status'),
        ...prev.activities.slice(0, 19),
      ],
    }));
    const target = state.orders.find((o) => o.id === orderId);
    if (target && isAdmin) {
      void pushPublicOrderProjection({ ...target, status: stage }).catch(() => {});
    }
  };

  const updateOrderDetails = (orderId: string, patch: Partial<OrderRecord>) => {
    const nowDate = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => {
        if (o.id !== orderId) return o;
        const merged = { ...o, ...patch, updatedAt: nowDate };
        const totals = calculateOrderTotals({
          basePrice: merged.basePrice,
          addOns: merged.addOns,
          discount: merged.discount,
          amountPaid: merged.amountPaid,
        });
        return {
          ...merged,
          totalCost: totals.totalCost,
          addOnsTotal: totals.addOnsTotal,
          discount: totals.discount,
          amountPaid: totals.amountPaid,
        };
      }),
    }));
  };

  const acceptOnlineOrder = (orderId: string) => {
    updateOrderStage(orderId, 'Received');
  };

  const rejectOnlineOrder = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => o.id !== orderId),
      activities: [
        appendActivity(`Pending online order ${orderId} rejected and archived`, 'status'),
        ...prev.activities.slice(0, 19),
      ],
    }));
  };

  const addCustomer = (data: Omit<CustomerRecord, 'id' | 'joinedDate' | 'measurements'>) => {
    const newId = `CUST-${101 + state.customers.length + 1}`;
    const customer: CustomerRecord = {
      ...data,
      id: newId,
      joinedDate: new Date().toISOString().slice(0, 10),
      measurements: [],
    };
    setState((prev) => ({
      ...prev,
      customers: [customer, ...prev.customers],
      activities: [
        appendActivity(`New customer ${customer.name} (${customer.id}) added to vault`, 'customer'),
        ...prev.activities.slice(0, 19),
      ],
    }));
    return customer;
  };

  const addMeasurementSnapshot = (
    customerId: string,
    snapshot: Omit<MeasurementSet, 'id' | 'customerId' | 'recordedAt'>
  ) => {
    const entry: MeasurementSet = {
      ...snapshot,
      id: `MS-${Date.now().toString().slice(-5)}`,
      customerId,
      recordedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId
          ? { ...c, measurements: [entry, ...c.measurements] }
          : c
      ),
      activities: [
        appendActivity(`Measurement audit snapshot logged for ${customerId} (${entry.garmentCategory})`, 'customer'),
        ...prev.activities.slice(0, 19),
      ],
    }));
  };

  const updateInventoryQty = (itemId: string, nextQty: number) => {
    const safeQty = Math.max(0, nextQty);
    const nowDate = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) =>
        i.id === itemId ? { ...i, quantity: safeQty, updatedAt: nowDate } : i
      ),
    }));
  };

  const addInventoryItem = (item: Omit<InventoryRecord, 'id' | 'updatedAt'>) => {
    const nowDate = new Date().toISOString().slice(0, 10);
    const newItem: InventoryRecord = {
      ...item,
      id: `INV-${Date.now().toString().slice(-4)}`,
      updatedAt: nowDate,
    };
    setState((prev) => ({
      ...prev,
      inventory: [newItem, ...prev.inventory],
      activities: [
        appendActivity(`Inventory item ${newItem.name} added (${newItem.quantity} ${newItem.unit})`, 'inventory'),
        ...prev.activities.slice(0, 19),
      ],
    }));
  };

  const updateRate = (rateId: string, price: number, karigarPayout: number) => {
    const nowDate = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const updatedRates = prev.rates.map((r) =>
        r.id === rateId
          ? { ...r, price: Math.max(0, price), karigarPayout: Math.max(0, karigarPayout), updatedAt: nowDate }
          : r
      );
      const changed = updatedRates.find((r) => r.id === rateId);
      const updatedCategories =
        changed && changed.type === 'base'
          ? prev.categories.map((cat) =>
              cat.name.toLowerCase() === changed.name.toLowerCase()
                ? { ...cat, basePrice: changed.price, karigarRate: changed.karigarPayout }
                : cat
            )
          : prev.categories;
      return {
        ...prev,
        rates: updatedRates,
        categories: updatedCategories,
      };
    });
  };

  const addRateItem = (item: Omit<RateItem, 'id' | 'updatedAt'>) => {
    const newRate: RateItem = {
      ...item,
      id: `rate-${Date.now().toString().slice(-5)}`,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      rates: [...prev.rates, newRate],
    }));
  };

  const addExpense = (exp: Omit<ExpenseRecord, 'id'>) => {
    const record: ExpenseRecord = {
      ...exp,
      id: `EXP-${Date.now().toString().slice(-4)}`,
    };
    setState((prev) => ({
      ...prev,
      expenses: [record, ...prev.expenses],
      activities: [
        appendActivity(`Expense logged: ${record.title} (PKR ${record.amount.toLocaleString()})`, 'expense'),
        ...prev.activities.slice(0, 19),
      ],
    }));
  };

  const addCategory = (cat: Omit<CategoryTemplate, 'id' | 'slug' | 'isDefault'>) => {
    const slug = cat.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-');
    const newCat: CategoryTemplate = {
      ...cat,
      id: `cat-${slug}-${Date.now().toString().slice(-3)}`,
      slug,
      isDefault: false,
    };
    setState((prev) => ({
      ...prev,
      categories: [...prev.categories, newCat],
      rates: [
        ...prev.rates,
        {
          id: `rate-base-${slug}`,
          name: newCat.name,
          type: 'base',
          category: newCat.name,
          price: newCat.basePrice,
          karigarPayout: newCat.karigarRate,
          description: newCat.description,
          updatedAt: new Date().toISOString().slice(0, 10),
        },
      ],
    }));
  };

  const deleteCategory = (categoryId: string): { ok: boolean; error?: string } => {
    const target = state.categories.find((c) => c.id === categoryId);
    if (!target) return { ok: false, error: 'Category not found.' };
    if (target.isDefault) {
      return { ok: false, error: `${target.name} is a protected default category and cannot be removed.` };
    }
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== categoryId),
    }));
    return { ok: true };
  };

  const addKarigarAdvance = (karigarId: string, amount: number) => {
    const safeAmt = Math.max(0, amount);
    if (safeAmt === 0) return;
    setState((prev) => ({
      ...prev,
      karigars: prev.karigars.map((k) =>
        k.id === karigarId ? { ...k, advanceTaken: k.advanceTaken + safeAmt } : k
      ),
      activities: [
        appendActivity(`Saturday advance PKR ${safeAmt.toLocaleString()} issued to ${karigarId}`, 'payroll'),
        ...prev.activities.slice(0, 19),
      ],
    }));
  };

  const markKarigarPaid = (karigarId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.karigarId === karigarId && ['Pressing/QC', 'Ready', 'Delivered'].includes(o.status)
          ? { ...o, karigarPaid: true, updatedAt: today }
          : o
      ),
      karigars: prev.karigars.map((k) =>
        k.id === karigarId ? { ...k, advanceTaken: 0, lastPaidDate: today } : k
      ),
      activities: [
        appendActivity(`Monthly payout settled for craftsman ${karigarId}`, 'payroll'),
        ...prev.activities.slice(0, 19),
      ],
    }));
  };

  const createBroadcast = (title: string, message: string) => {
    const record: BroadcastRecord = {
      id: `BC-${Date.now().toString().slice(-4)}`,
      title: title.trim(),
      message: message.trim(),
      audienceCount: state.customers.length,
      sentAt: new Date().toISOString().slice(0, 10),
      channel: 'WhatsApp Broadcast',
    };
    setState((prev) => ({
      ...prev,
      broadcasts: [record, ...prev.broadcasts],
      activities: [
        appendActivity(`WhatsApp broadcast queued: "${record.title}" (${record.audienceCount} clients)`, 'order'),
        ...prev.activities.slice(0, 19),
      ],
    }));
  };

  const subscribeNewsletter = (email: string) => {
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@')) return;
    setState((prev) => ({
      ...prev,
      newsletterEmails: prev.newsletterEmails.includes(cleaned)
        ? prev.newsletterEmails
        : [cleaned, ...prev.newsletterEmails],
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      customers: SEED_CUSTOMERS,
      orders: SEED_ORDERS,
      karigars: SEED_KARIGARS,
      inventory: SEED_INVENTORY,
      rates: SEED_RATES,
      expenses: SEED_EXPENSES,
      categories: SEED_CATEGORIES,
      broadcasts: SEED_BROADCASTS,
      activities: SEED_ACTIVITIES,
      newsletterEmails: [],
    });
  };

  const signInAdmin = async () => {
    await signInWithGooglePopup();
  };

  const signOutAdmin = async () => {
    await signOutUser();
  };

  const syncWorkspaceToCloud = async (): Promise<string> => {
    if (!user || !isAdmin) {
      throw new Error('Sign in with the verified admin Google account to sync to Firestore.');
    }
    setCloudSyncStatus('syncing');
    try {
      const batch = writeBatch(db);
      for (const order of state.orders.slice(0, 10)) {
        batch.set(doc(db, 'orders', order.id), {
          orderId: order.id,
          userId: user.uid,
          customerId: order.customerId,
          customerName: order.customerName,
          garmentType: order.garmentType,
          status: order.status,
          source: order.source,
          fabricOrigin: order.fabricOrigin,
          measurementMode: order.measurementMode,
          fabricRack: order.fabricRack,
          fabricMeters: order.fabricMeters,
          fabricColor: order.fabricColor,
          dueDate: order.dueDate,
          totalCost: order.totalCost,
          discount: order.discount,
          amountPaid: order.amountPaid,
          notes: order.referenceNotes ?? '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'publicOrderStatus', order.id), {
          orderId: order.id,
          garmentType: order.garmentType,
          status: order.status,
          dueDate: order.dueDate,
          totalCost: order.totalCost,
          amountPaid: order.amountPaid,
          remainingBalance: Math.max(0, order.totalCost - order.amountPaid),
          updatedAt: serverTimestamp(),
        });
      }
      for (const rate of state.rates.slice(0, 12)) {
        batch.set(doc(db, 'rates', rate.id), {
          rateId: rate.id,
          name: rate.name,
          type: rate.type,
          price: rate.price,
          karigarPayout: rate.karigarPayout,
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'publicCatalog', rate.id), {
          itemId: rate.id,
          name: rate.name,
          category: rate.type,
          baseRate: rate.price,
          description: rate.description ?? '',
          isPublic: true,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setCloudSyncStatus('synced');
      return 'Synced orders, public tracking statuses, and live rates to Firestore.';
    } catch (err) {
      setCloudSyncStatus('error');
      handleFirestoreError(err, OperationType.WRITE, 'batchSync');
    }
  };

  const pullPublicRatesFromCloud = async () => {
    try {
      const snap = await getDocs(query(collection(db, 'publicCatalog'), limit(30)));
      if (!snap.empty) {
        setState((prev) => {
          const map = new Map(prev.rates.map((r) => [r.id, r]));
          snap.forEach((docSnap) => {
            const data = docSnap.data();
            const existing = map.get(docSnap.id);
            if (existing && typeof data.baseRate === 'number') {
              map.set(docSnap.id, { ...existing, price: data.baseRate });
            }
          });
          return { ...prev, rates: Array.from(map.values()) };
        });
      }
    } catch {
      // Quietly keep local rates if public catalog isn't seeded yet
    }
  };

  const value = useMemo<AtelierContextValue>(
    () => ({
      ...state,
      user,
      authReady,
      isAdmin,
      cloudSyncStatus,
      signInAdmin,
      signOutAdmin,
      syncWorkspaceToCloud,
      pullPublicRatesFromCloud,
      createOrder,
      updateOrderStage,
      updateOrderDetails,
      acceptOnlineOrder,
      rejectOnlineOrder,
      addCustomer,
      addMeasurementSnapshot,
      updateInventoryQty,
      addInventoryItem,
      updateRate,
      addRateItem,
      addExpense,
      addCategory,
      deleteCategory,
      addKarigarAdvance,
      markKarigarPaid,
      createBroadcast,
      subscribeNewsletter,
      resetDemoData,
    }),
    [state, user, authReady, isAdmin, cloudSyncStatus]
  );

  return <AtelierContext.Provider value={value}>{children}</AtelierContext.Provider>;
}

export function useAtelier() {
  const ctx = useContext(AtelierContext);
  if (!ctx) throw new Error('useAtelier must be used inside AtelierProvider');
  return ctx;
}
