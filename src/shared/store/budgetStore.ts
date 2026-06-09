import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Budget, Category } from '../types';
import { budgetStorage } from '../utils/storage';
import { generateId, calculateTotalBudget, calculateTotalSpent, checkBudgetStatus } from '../utils/calculator';
import { useSettingsStore } from './settingsStore';

interface BudgetState {
  budgets: Budget[];
  isLoaded: boolean;
  loadBudgets: () => Promise<void>;
  addBudget: (category: Category, limit: number) => Promise<void>;
  updateBudget: (id: string, limit: number) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  updateSpent: (category: Category, amount: number) => Promise<void>;
  checkOverspend: (category: Category, amount: number) => boolean;
  getCategoryBudget: (category: Category) => Budget | undefined;
}

export const useBudgetStore = create<BudgetState>()(
  persist(
    (set, get) => ({
      budgets: [],
      isLoaded: false,

      loadBudgets: async () => {
        const budgets = await budgetStorage.getAll();
        set({ budgets, isLoaded: true });
      },

      addBudget: async (category: Category, limit: number) => {
        const newBudget: Budget = {
          id: generateId(),
          category,
          limit,
          spent: 0,
          period: 'monthly',
          createdAt: new Date().toISOString(),
        };
        const budgets = [...get().budgets, newBudget];
        await budgetStorage.setAll(budgets);
        set({ budgets });
      },

      updateBudget: async (id: string, limit: number) => {
        const budgets = get().budgets.map(b => 
          b.id === id ? { ...b, limit } : b
        );
        await budgetStorage.setAll(budgets);
        set({ budgets });
      },

      deleteBudget: async (id: string) => {
        const budgets = get().budgets.filter(b => b.id !== id);
        await budgetStorage.setAll(budgets);
        set({ budgets });
      },

      updateSpent: async (category: Category, amount: number) => {
        const budgets = get().budgets.map(b => 
          b.category === category ? { ...b, spent: b.spent + amount } : b
        );
        await budgetStorage.setAll(budgets);
        set({ budgets });
      },

      checkOverspend: (category: Category, amount: number) => {
        const { budgets } = get();
        const settings = useSettingsStore.getState().settings;
        const result = checkBudgetStatus(category, amount, budgets, settings);
        return result.status === 'danger';
      },

      getCategoryBudget: (category: Category) => {
        return get().budgets.find(b => b.category === category);
      },
    }),
    {
      name: 'budget-storage',
      partialize: (state) => ({ budgets: state.budgets }),
    }
  )
);

export const useTotalBudget = () => {
  const budgets = useBudgetStore(state => state.budgets);
  return {
    totalBudget: calculateTotalBudget(budgets),
    totalSpent: calculateTotalSpent(budgets),
    remaining: calculateTotalBudget(budgets) - calculateTotalSpent(budgets),
  };
};
