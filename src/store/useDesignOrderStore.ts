import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  CartItem,
  CustomDesignUpload,
  GarmentDesign,
  StyleAddOnSelection,
} from '../types/tailor';
import { getStyleOptionsForCategory } from '../data/designCatalog';

const EMPTY_STYLE_SELECTION: StyleAddOnSelection = {
  collar: '',
  cuff: '',
  fit: '',
  buttonsLining: '',
  extraModifierIds: [],
};

interface DesignOrderStoreState {
  selectedCategorySlug: string;
  selectedCategoryName: string;
  selectedDesignId: string | null;
  selectedDesign: GarmentDesign | null;
  customUpload: CustomDesignUpload | null;
  isCustomUploadSelected: boolean;
  styleAddOns: StyleAddOnSelection;
  cart: CartItem[];

  selectCategory: (slug: string, name: string) => void;
  selectDesign: (design: GarmentDesign) => void;
  selectCustomUpload: (upload: CustomDesignUpload) => void;
  updateCustomUploadNotes: (notes: string) => void;
  clearCustomUpload: () => void;
  updateStyleField: (
    field: 'collar' | 'cuff' | 'fit' | 'buttonsLining',
    value: string
  ) => void;
  toggleExtraModifier: (modifierId: string) => void;
  addToCart: (item: CartItem) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  resetSelectionDraft: () => void;
}

function defaultStyleForSlug(slug: string): StyleAddOnSelection {
  const opts = getStyleOptionsForCategory(slug);
  return {
    collar: opts.collar[0]?.label ?? '',
    cuff: opts.cuff[0]?.label ?? '',
    fit: opts.fit[0]?.label ?? '',
    buttonsLining: opts.buttonsLining[0]?.label ?? '',
    extraModifierIds: [],
  };
}

export const useDesignOrderStore = create<DesignOrderStoreState>()(
  persist(
    (set, get) => ({
      selectedCategorySlug: 'shalwar-qameez',
      selectedCategoryName: 'Shalwar Qameez',
      selectedDesignId: null,
      selectedDesign: null,
      customUpload: null,
      isCustomUploadSelected: false,
      styleAddOns: defaultStyleForSlug('shalwar-qameez'),
      cart: [],

      selectCategory: (slug, name) => {
        const current = get();
        const sameCategory = current.selectedCategorySlug === slug;
        if (sameCategory) {
          set({ selectedCategoryName: name });
          return;
        }
        set({
          selectedCategorySlug: slug,
          selectedCategoryName: name,
          selectedDesignId: null,
          selectedDesign: null,
          isCustomUploadSelected: false,
          customUpload: null,
          styleAddOns: defaultStyleForSlug(slug),
        });
      },

      selectDesign: (design) => {
        set({
          selectedCategorySlug: design.categorySlug,
          selectedCategoryName: design.categoryName,
          selectedDesignId: design.id,
          selectedDesign: design,
          isCustomUploadSelected: false,
          styleAddOns: {
            collar: design.defaultCollar,
            cuff: design.defaultCuff,
            fit: design.defaultFit,
            buttonsLining: design.defaultButtonsLining,
            extraModifierIds: get().styleAddOns.extraModifierIds,
          },
        });
      },

      selectCustomUpload: (upload) => {
        const slug = get().selectedCategorySlug;
        set({
          selectedDesignId: null,
          selectedDesign: null,
          customUpload: upload,
          isCustomUploadSelected: true,
          styleAddOns: {
            ...defaultStyleForSlug(slug),
            extraModifierIds: get().styleAddOns.extraModifierIds,
          },
        });
      },

      updateCustomUploadNotes: (notes) => {
        const existing = get().customUpload;
        if (existing) {
          set({
            customUpload: { ...existing, notes },
          });
        } else {
          set({
            customUpload: { imageDataUrl: '', fileName: '', notes },
            isCustomUploadSelected: true,
            selectedDesignId: null,
            selectedDesign: null,
          });
        }
      },

      clearCustomUpload: () => {
        set({
          customUpload: null,
          isCustomUploadSelected: false,
        });
      },

      updateStyleField: (field, value) => {
        set((state) => ({
          styleAddOns: {
            ...state.styleAddOns,
            [field]: value,
          },
        }));
      },

      toggleExtraModifier: (modifierId) => {
        set((state) => {
          const exists = state.styleAddOns.extraModifierIds.includes(modifierId);
          return {
            styleAddOns: {
              ...state.styleAddOns,
              extraModifierIds: exists
                ? state.styleAddOns.extraModifierIds.filter((id) => id !== modifierId)
                : [...state.styleAddOns.extraModifierIds, modifierId],
            },
          };
        });
      },

      addToCart: (item) => {
        set((state) => ({
          cart: [item, ...state.cart],
        }));
      },

      removeFromCart: (itemId) => {
        set((state) => ({
          cart: state.cart.filter((item) => item.id !== itemId),
        }));
      },

      clearCart: () => {
        set({ cart: [] });
      },

      resetSelectionDraft: () => {
        const slug = get().selectedCategorySlug;
        set({
          selectedDesignId: null,
          selectedDesign: null,
          customUpload: null,
          isCustomUploadSelected: false,
          styleAddOns: slug ? defaultStyleForSlug(slug) : EMPTY_STYLE_SELECTION,
        });
      },
    }),
    {
      name: 'saifi_design_order_store_v1',
      partialize: (state) => ({
        selectedCategorySlug: state.selectedCategorySlug,
        selectedCategoryName: state.selectedCategoryName,
        selectedDesignId: state.selectedDesignId,
        selectedDesign: state.selectedDesign,
        customUpload: state.customUpload,
        isCustomUploadSelected: state.isCustomUploadSelected,
        styleAddOns: state.styleAddOns,
        cart: state.cart,
      }),
    }
  )
);
