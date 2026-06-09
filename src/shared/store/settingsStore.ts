import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Settings, InstallmentRate } from '../types';
import { settingsStorage } from '../utils/storage';

interface SettingsState {
  settings: Settings;
  isLoaded: boolean;
  loadSettings: () => Promise<void>;
  updateSettings: (updates: Partial<Settings>) => Promise<void>;
  updateInstallmentRate: (months: number, rate: number) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: {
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
      },
      isLoaded: false,

      loadSettings: async () => {
        const settings = await settingsStorage.get();
        set({ settings, isLoaded: true });
      },

      updateSettings: async (updates: Partial<Settings>) => {
        const newSettings = { ...get().settings, ...updates };
        await settingsStorage.set(newSettings);
        set({ settings: newSettings });
      },

      updateInstallmentRate: async (months: number, rate: number) => {
        const rates = get().settings.installmentRates.map(r =>
          r.months === months ? { ...r, rate } : r
        );
        if (!rates.find(r => r.months === months)) {
          rates.push({ months, rate });
        }
        const newSettings = { ...get().settings, installmentRates: rates };
        await settingsStorage.set(newSettings);
        set({ settings: newSettings });
      },
    }),
    {
      name: 'settings-storage',
      partialize: (state) => ({ settings: state.settings }),
    }
  )
);

export const useInstallmentRate = (months: number): InstallmentRate | undefined => {
  return useSettingsStore(state => 
    state.settings.installmentRates.find(r => r.months === months)
  );
};
