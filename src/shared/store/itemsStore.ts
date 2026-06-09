import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PendingItem, WishItem, Category, NecessityLevel } from '../types';
import { pendingItemsStorage, wishItemsStorage } from '../utils/storage';
import { generateId, generatePurchaseReasons, generateNotPurchaseReasons } from '../utils/calculator';

interface ItemsState {
  pendingItems: PendingItem[];
  wishItems: WishItem[];
  isLoaded: boolean;
  loadItems: () => Promise<void>;
  addPendingItem: (item: Omit<PendingItem, 'id' | 'createdAt' | 'coolUntil' | 'status' | 'purchaseReasons' | 'notPurchaseReasons'>) => Promise<void>;
  confirmItem: (id: string) => Promise<{ confirmed: boolean; item?: PendingItem }>;
  cancelItem: (id: string) => Promise<void>;
  moveToWishlist: (id: string) => Promise<void>;
  updateNecessityLevel: (id: string, level: NecessityLevel) => Promise<void>;
  updateCoupon: (id: string, code: string, value: number) => Promise<void>;
  addWishItem: (item: Omit<WishItem, 'id' | 'status' | 'createdAt'>) => Promise<void>;
  updateWishItem: (id: string, updates: Partial<WishItem>) => Promise<void>;
  markWishPurchased: (id: string) => Promise<void>;
  deleteWishItem: (id: string) => Promise<void>;
  generateReasons: (id: string) => Promise<void>;
}

export const useItemsStore = create<ItemsState>()(
  persist(
    (set, get) => ({
      pendingItems: [],
      wishItems: [],
      isLoaded: false,

      loadItems: async () => {
        const [pendingItems, wishItems] = await Promise.all([
          pendingItemsStorage.getAll(),
          wishItemsStorage.getAll(),
        ]);
        set({ pendingItems, wishItems, isLoaded: true });
      },

      addPendingItem: async (item) => {
        const coolUntil = new Date();
        coolUntil.setHours(coolUntil.getHours() + item.coolingHours);

        const newItem: PendingItem = {
          ...item,
          id: generateId(),
          createdAt: new Date().toISOString(),
          coolUntil: coolUntil.toISOString(),
          status: 'pending',
          purchaseReasons: generatePurchaseReasons(),
          notPurchaseReasons: generateNotPurchaseReasons(),
        };

        const pendingItems = [...get().pendingItems, newItem];
        await pendingItemsStorage.setAll(pendingItems);
        set({ pendingItems });
      },

      confirmItem: async (id: string) => {
        const item = get().pendingItems.find(i => i.id === id);
        if (!item) return { confirmed: false };

        const now = new Date();
        const coolUntil = new Date(item.coolUntil);
        
        if (now < coolUntil) {
          return { confirmed: false, item };
        }

        const pendingItems = get().pendingItems.map(i =>
          i.id === id ? { ...i, status: 'confirmed' as const } : i
        );
        await pendingItemsStorage.setAll(pendingItems);
        set({ pendingItems });
        return { confirmed: true, item };
      },

      cancelItem: async (id: string) => {
        const pendingItems = get().pendingItems.map(i =>
          i.id === id ? { ...i, status: 'cancelled' as const } : i
        );
        await pendingItemsStorage.setAll(pendingItems);
        set({ pendingItems });
      },

      moveToWishlist: async (id: string) => {
        const item = get().pendingItems.find(i => i.id === id);
        if (!item) return;

        const wishItem: WishItem = {
          id: generateId(),
          name: item.name,
          targetPrice: item.price,
          category: item.category,
          necessityLevel: item.necessityLevel || 3,
          reasons: item.purchaseReasons,
          status: 'active',
          createdAt: new Date().toISOString(),
        };

        const pendingItems = get().pendingItems.filter(i => i.id !== id);
        const wishItems = [...get().wishItems, wishItem];
        
        await Promise.all([
          pendingItemsStorage.setAll(pendingItems),
          wishItemsStorage.setAll(wishItems),
        ]);
        set({ pendingItems, wishItems });
      },

      updateNecessityLevel: async (id: string, level: NecessityLevel) => {
        const pendingItems = get().pendingItems.map(i =>
          i.id === id ? { ...i, necessityLevel: level } : i
        );
        await pendingItemsStorage.setAll(pendingItems);
        set({ pendingItems });
      },

      updateCoupon: async (id: string, code: string, value: number) => {
        const pendingItems = get().pendingItems.map(i =>
          i.id === id ? { ...i, couponCode: code, couponValue: value } : i
        );
        await pendingItemsStorage.setAll(pendingItems);
        set({ pendingItems });
      },

      addWishItem: async (item) => {
        const newItem: WishItem = {
          ...item,
          id: generateId(),
          status: 'active',
          createdAt: new Date().toISOString(),
        };
        const wishItems = [...get().wishItems, newItem];
        await wishItemsStorage.setAll(wishItems);
        set({ wishItems });
      },

      updateWishItem: async (id: string, updates) => {
        const wishItems = get().wishItems.map(i =>
          i.id === id ? { ...i, ...updates } : i
        );
        await wishItemsStorage.setAll(wishItems);
        set({ wishItems });
      },

      markWishPurchased: async (id: string) => {
        const wishItems = get().wishItems.map(i =>
          i.id === id ? { ...i, status: 'purchased' as const } : i
        );
        await wishItemsStorage.setAll(wishItems);
        set({ wishItems });
      },

      deleteWishItem: async (id: string) => {
        const wishItems = get().wishItems.filter(i => i.id !== id);
        await wishItemsStorage.setAll(wishItems);
        set({ wishItems });
      },

      generateReasons: async (id: string) => {
        const pendingItems = get().pendingItems.map(i =>
          i.id === id ? {
            ...i,
            purchaseReasons: generatePurchaseReasons(),
            notPurchaseReasons: generateNotPurchaseReasons(),
          } : i
        );
        await pendingItemsStorage.setAll(pendingItems);
        set({ pendingItems });
      },
    }),
    {
      name: 'items-storage',
      partialize: (state) => ({ 
        pendingItems: state.pendingItems,
        wishItems: state.wishItems,
      }),
    }
  )
);

export const usePendingCount = () => {
  return useItemsStore(state => state.pendingItems.filter(i => i.status === 'pending').length);
};

export const useCoolingCount = () => {
  const pendingItems = useItemsStore(state => state.pendingItems);
  return pendingItems.filter(i => {
    if (i.status !== 'pending') return false;
    return new Date(i.coolUntil) > new Date();
  }).length;
};
