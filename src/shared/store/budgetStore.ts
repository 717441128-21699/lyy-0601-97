import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Budget, Category, ExpenseRecord } from '../types';
import { budgetStorage } from '../utils/storage';
import { generateId, calculateTotalBudget, calculateTotalSpent, checkBudgetStatus } from '../utils/calculator';
import { useSettingsStore } from './settingsStore';
import { useRecordsStore } from './recordsStore';
import { CATEGORIES } from '../constants/categories';

function getMonthKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export interface MonthTrendData {
  month: string;
  monthLabel: string;
  budgets: { category: Category; limit: number; spent: number; remaining: number }[];
  totalBudget: number;
  totalSpent: number;
  totalRemaining: number;
}

export interface NextMonthSuggestion {
  category: Category;
  categoryName: string;
  currentLimit: number;
  avgSpent: number;
  suggestedLimit: number;
  reason: string;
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
  getThreeMonthTrend: () => MonthTrendData[];
  generateNextMonthSuggestions: () => NextMonthSuggestion[];
  applyNextMonthSuggestions: () => Promise<void>;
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

      getThreeMonthTrend: (): MonthTrendData[] => {
        const records = useRecordsStore.getState().records;
        const now = new Date();
        const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
        
        return [-2, -1, 0].map(offset => {
          const date = new Date(now.getFullYear(), now.getMonth() + offset, 1);
          const month = getMonthKey(date);
          const monthBudgets = get().budgets.filter(b => b.month === month);
          const monthRecords = records.filter(r => {
            const d = new Date(r.date);
            return d.getFullYear() === date.getFullYear() && d.getMonth() === date.getMonth();
          });
          
          const categorySpent: Record<Category, number> = {} as Record<Category, number>;
          monthRecords.forEach(r => {
            categorySpent[r.category] = (categorySpent[r.category] || 0) + r.amount;
          });
          
          const budgets = CATEGORIES.map(cat => {
            const budget = monthBudgets.find(b => b.category === cat.key);
            const spent = categorySpent[cat.key] || 0;
            const limit = budget?.limit || 0;
            return {
              category: cat.key,
              limit,
              spent,
              remaining: limit - spent,
            };
          }).filter(b => b.limit > 0 || b.spent > 0);
          
          const totalBudget = budgets.reduce((s, b) => s + b.limit, 0);
          const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
          
          return {
            month,
            monthLabel: offset === 0 ? '本月' : monthNames[date.getMonth()],
            budgets,
            totalBudget,
            totalSpent,
            totalRemaining: totalBudget - totalSpent,
          };
        });
      },

      generateNextMonthSuggestions: (): NextMonthSuggestion[] => {
        const trend = get().getThreeMonthTrend();
        const [m1, m2, m3] = trend;
        
        return CATEGORIES.map(cat => {
          const spent1 = m1.budgets.find(b => b.category === cat.key)?.spent || 0;
          const spent2 = m2.budgets.find(b => b.category === cat.key)?.spent || 0;
          const spent3 = m3.budgets.find(b => b.category === cat.key)?.spent || 0;
          const currentLimit = m3.budgets.find(b => b.category === cat.key)?.limit || 0;
          
          const avgSpent = Math.round((spent1 + spent2 + spent3) / 3 * 100) / 100;
          
          let suggestedLimit: number;
          let reason: string;
          
          if (currentLimit === 0) {
            suggestedLimit = Math.round(avgSpent * 1.1 * 100) / 100;
            reason = '未设置预算，建议按近三月平均消费上浮10%设置';
          } else if (spent3 > currentLimit * 1.2) {
            suggestedLimit = Math.round(Math.max(currentLimit * 1.2, avgSpent * 1.1) * 100) / 100;
            reason = `本月超支20%以上，建议上调预算`;
          } else if (spent3 < currentLimit * 0.5 && avgSpent < currentLimit * 0.6) {
            suggestedLimit = Math.round(Math.max(avgSpent * 1.1, currentLimit * 0.7) * 100) / 100;
            reason = '连续三月消费不足预算60%，建议下调预算';
          } else if (avgSpent > currentLimit * 0.9) {
            suggestedLimit = Math.round(avgSpent * 1.15 * 100) / 100;
            reason = '近三月平均消费接近预算上限，建议适当上调';
          } else {
            suggestedLimit = currentLimit;
            reason = '预算设置合理，建议保持';
          }
          
          return {
            category: cat.key,
            categoryName: cat.name,
            currentLimit,
            avgSpent,
            suggestedLimit,
            reason,
          };
        }).filter(s => s.currentLimit > 0 || s.avgSpent > 0);
      },

      applyNextMonthSuggestions: async () => {
        const suggestions = get().generateNextMonthSuggestions();
        const now = new Date();
        const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        const nextMonthKey = getMonthKey(nextMonth);
        
        const existingNextBudgets = get().budgets.filter(b => b.month === nextMonthKey);
        if (existingNextBudgets.length > 0) {
          if (!confirm('下月已有预算设置，是否覆盖？')) {
            return;
          }
          const remaining = get().budgets.filter(b => b.month !== nextMonthKey);
          await budgetStorage.setAll(remaining);
          set({ budgets: remaining });
        }
        
        const newBudgets: Budget[] = suggestions.map(s => ({
          id: generateId(),
          category: s.category,
          limit: s.suggestedLimit,
          spent: 0,
          period: 'monthly',
          month: nextMonthKey,
          createdAt: new Date().toISOString(),
        }));
        
        const allBudgets = [...get().budgets, ...newBudgets];
        await budgetStorage.setAll(allBudgets);
        set({ budgets: allBudgets, currentMonth: nextMonthKey });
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
