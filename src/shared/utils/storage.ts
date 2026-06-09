import type { Budget, PendingItem, ExpenseRecord, WishItem, Settings } from '../types';

const STORAGE_KEYS = {
  BUDGETS: 'budgets',
  PENDING_ITEMS: 'pendingItems',
  RECORDS: 'records',
  WISH_ITEMS: 'wishItems',
  SETTINGS: 'settings',
} as const;

export const storage = {
  async get<T>(key: string, defaultValue: T): Promise<T> {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        const result = await chrome.storage.local.get(key);
        return result[key] ?? defaultValue;
      }
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  async set<T>(key: string, value: T): Promise<void> {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        await chrome.storage.local.set({ [key]: value });
      } else {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (error) {
      console.error('Storage set error:', error);
    }
  },

  async remove(key: string): Promise<void> {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        await chrome.storage.local.remove(key);
      } else {
        localStorage.removeItem(key);
      }
    } catch (error) {
      console.error('Storage remove error:', error);
    }
  },
};

export const budgetStorage = {
  getAll: () => storage.get<Budget[]>(STORAGE_KEYS.BUDGETS, []),
  setAll: (budgets: Budget[]) => storage.set(STORAGE_KEYS.BUDGETS, budgets),
};

export const pendingItemsStorage = {
  getAll: () => storage.get<PendingItem[]>(STORAGE_KEYS.PENDING_ITEMS, []),
  setAll: (items: PendingItem[]) => storage.set(STORAGE_KEYS.PENDING_ITEMS, items),
};

export const recordsStorage = {
  getAll: () => storage.get<ExpenseRecord[]>(STORAGE_KEYS.RECORDS, []),
  setAll: (records: ExpenseRecord[]) => storage.set(STORAGE_KEYS.RECORDS, records),
};

export const wishItemsStorage = {
  getAll: () => storage.get<WishItem[]>(STORAGE_KEYS.WISH_ITEMS, []),
  setAll: (items: WishItem[]) => storage.set(STORAGE_KEYS.WISH_ITEMS, items),
};

export const settingsStorage = {
  get: () => storage.get<Settings>(STORAGE_KEYS.SETTINGS, {
    defaultCoolingHours: 24,
    overspendThreshold: 80,
    installmentRates: [
      { months: 3, rate: 2.5 },
      { months: 6, rate: 4.5 },
      { months: 12, rate: 8.8 },
      { months: 24, rate: 15.6 },
    ],
    autoDetectProducts: true,
    reminderNotifications: true,
  }),
  set: (settings: Settings) => storage.set(STORAGE_KEYS.SETTINGS, settings),
};
