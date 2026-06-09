import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Budget, Category } from '../types';
import { budgetStorage } from '../utils/storage';
import { generateId, calculateTotalBudget, calculateTotalSpent, checkBudgetStatus } from '../utils/calculator';
import { useSettingsStore } from './settingsStore';

function getMonthKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

interface BudgetState {
  budgets: Budget[];
  isLoaded: boolean;
  currentMonth: string;
  loadBudgets: () => Promise<void>;
  setCurrentMonth: (month: string) => void;
  addBudget: (category: Category, limit: number, month?: string) => Promise<void>;
  updateBudget: (id: string, limit: number) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  updateSpent: (category: Category, amount: number, date?: string) => Promise<void>;
  checkOverspend: (category: Category, amount: number, month?: string) => boolean;
  getCategoryBudget: (category: Category, month?: string) => Budget | undefined;
  getMonthBudgets: (month?: string) => Budget[];
  copyBudgetsFromMonth: (fromMonth: string, toMonth: string) => Promise<void>;
}

export const useBudgetStore = create<BudgetState>()(
  persist(
    (set, get) => ({
      budgets: [],
      isLoaded: false,
      currentMonth: getMonthKey(),

      loadBudgets: async () => {
        const budgets = await budgetStorage.getAll();
        const now = new Date();
        const currentMonthKey = getMonthKey(now);
        
        const existingBudgets = budgets.filter(b => b.month === currentMonthKey);
        if (existingBudgets.length === 0 && budgets.length > 0) {
          const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          const lastMonthKey = getMonthKey(lastMonth);
          const lastMonthBudgets = budgets.filter(b => b.month === lastMonthKey);
          
          if (lastMonthBudgets.length > 0) {
            const newMonthBudgets = lastMonthBudgets.map(b => ({
              ...b,
              id: generateId(),
              spent: 0,
              month: currentMonthKey,
              createdAt: now.toISOString(),
            }));
            const allBudgets = [...budgets, ...newMonthBudgets];
            await budgetStorage.setAll(allBudgets);
            set({ budgets: allBudgets, isLoaded: true, currentMonth: currentMonthKey });
            return;
          }
        }
        
        set({ budgets, isLoaded: true, currentMonth: currentMonthKey });
      },

      setCurrentMonth: (month: string) => {
        set({ currentMonth: month });
      },

      addBudget: async (category: Category, limit: number, month?: string) => {
        const targetMonth = month || get().currentMonth;
        const newBudget: Budget = {
          id: generateId(),
          category,
          limit,
          spent: 0,
          period: 'monthly',
          month: targetMonth,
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

      updateSpent: async (category: Category, amount: number, date?: string) => {
        const targetMonth = date ? getMonthKey(new Date(date)) : get().currentMonth;
        const budgets = get().budgets.map(b => 
          b.category === category && b.month === targetMonth 
            ? { ...b, spent: Math.max(0, b.spent + amount) } 
            : b
        );
        await budgetStorage.setAll(budgets);
        set({ budgets });
      },

      checkOverspend: (category: Category, amount: number, month?: string) => {
        const targetMonth = month || get().currentMonth;
        const monthBudgets = get().getMonthBudgets(targetMonth);
        const settings = useSettingsStore.getState().settings;
        const result = checkBudgetStatus(category, amount, monthBudgets, settings);
        return result.status === 'danger';
      },

      getCategoryBudget: (category: Category, month?: string) => {
        const targetMonth = month || get().currentMonth;
        return get().budgets.find(b => b.category === category && b.month === targetMonth);
      },

      getMonthBudgets: (month?: string) => {
        const targetMonth = month || get().currentMonth;
        return get().budgets.filter(b => b.month === targetMonth);
      },

      copyBudgetsFromMonth: async (fromMonth: string, toMonth: string) => {
        const fromBudgets = get().budgets.filter(b => b.month === fromMonth);
        const existingToBudgets = get().budgets.filter(b => b.month === toMonth);
        
        if (existingToBudgets.length > 0) {
          return;
        }
        
        const now = new Date();
        const newBudgets = fromBudgets.map(b => ({
          ...b,
          id: generateId(),
          spent: 0,
          month: toMonth,
          createdAt: now.toISOString(),
        }));
        
        const allBudgets = [...get().budgets, ...newBudgets];
        await budgetStorage.setAll(allBudgets);
        set({ budgets: allBudgets });
      },
    }),
    {
      name: 'budget-storage',
      partialize: (state) => ({ budgets: state.budgets, currentMonth: state.currentMonth }),
    }
  )
);

export const useTotalBudget = (month?: string) => {
  const { budgets, getMonthBudgets } = useBudgetStore();
  const targetMonth = month || getMonthKey();
  const monthBudgets = budgets.filter(b => b.month === targetMonth);
  return {
    totalBudget: calculateTotalBudget(monthBudgets),
    totalSpent: calculateTotalSpent(monthBudgets),
    remaining: calculateTotalBudget(monthBudgets) - calculateTotalSpent(monthBudgets),
  };
};
