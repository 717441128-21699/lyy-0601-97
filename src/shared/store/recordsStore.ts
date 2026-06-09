import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ExpenseRecord, Category, MonthlySummary } from '../types';
import { recordsStorage } from '../utils/storage';
import { generateId } from '../utils/calculator';
import { exportRecordsToCSV, downloadCSV, type FilterSummary } from '../utils/exporter';
import { useBudgetStore } from './budgetStore';
import { useSettingsStore } from './settingsStore';
import { CATEGORIES } from '../constants/categories';

interface RecordsState {
  records: ExpenseRecord[];
  isLoaded: boolean;
  loadRecords: () => Promise<void>;
  addRecord: (record: Omit<ExpenseRecord, 'id' | 'createdAt'>) => Promise<void>;
  addHistoricalRecord: (record: Omit<ExpenseRecord, 'id' | 'createdAt'>) => Promise<void>;
  updateRecord: (id: string, updates: Partial<Omit<ExpenseRecord, 'id' | 'createdAt'>>) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
  deleteHistoricalRecord: (id: string) => Promise<void>;
  getMonthlySummary: (year: number, month: number) => MonthlySummary;
  getTodaySpent: () => number;
  exportToCSV: (records?: ExpenseRecord[], filterSummary?: FilterSummary) => void;
}

function getMonthKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function getRecordMonth(dateStr: string): string {
  const date = new Date(dateStr);
  return getMonthKey(date);
}

export const useRecordsStore = create<RecordsState>()(
  persist(
    (set, get) => ({
      records: [],
      isLoaded: false,

      loadRecords: async () => {
        const records = await recordsStorage.getAll();
        set({ records, isLoaded: true });
      },

      addRecord: async (record) => {
        const newRecord: ExpenseRecord = {
          ...record,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        const records = [...get().records, newRecord];
        await recordsStorage.setAll(records);
        set({ records });

        const updateSpent = useBudgetStore.getState().updateSpent;
        await updateSpent(record.category, record.amount, record.date);
      },

      addHistoricalRecord: async (record) => {
        const newRecord: ExpenseRecord = {
          ...record,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        const records = [...get().records, newRecord];
        await recordsStorage.setAll(records);
        set({ records });
      },

      updateRecord: async (id: string, updates: Partial<Omit<ExpenseRecord, 'id' | 'createdAt'>>) => {
        const record = get().records.find(r => r.id === id);
        if (!record) return;

        const oldCategory = record.category;
        const oldAmount = record.amount;
        const oldDate = record.date;
        const oldMonth = getRecordMonth(oldDate);

        const newRecord = { ...record, ...updates };
        const newMonth = getRecordMonth(newRecord.date);

        const records = get().records.map(r => r.id === id ? newRecord : r);
        await recordsStorage.setAll(records);
        set({ records });

        const updateSpent = useBudgetStore.getState().updateSpent;

        if (oldMonth === newMonth) {
          if (oldCategory !== newRecord.category) {
            await updateSpent(oldCategory, -oldAmount, oldDate);
            await updateSpent(newRecord.category, newRecord.amount, newRecord.date);
          } else {
            const diff = newRecord.amount - oldAmount;
            if (diff !== 0) {
              await updateSpent(newRecord.category, diff, newRecord.date);
            }
          }
        } else {
          await updateSpent(oldCategory, -oldAmount, oldDate);
          await updateSpent(newRecord.category, newRecord.amount, newRecord.date);
        }
      },

      deleteRecord: async (id: string) => {
        const record = get().records.find(r => r.id === id);
        if (!record) return;

        const records = get().records.filter(r => r.id !== id);
        await recordsStorage.setAll(records);
        set({ records });

        if (isCurrentMonth(record.date)) {
          const updateSpent = useBudgetStore.getState().updateSpent;
          await updateSpent(record.category, -record.amount, record.date);
        }
      },

      deleteHistoricalRecord: async (id: string) => {
        const record = get().records.find(r => r.id === id);
        if (!record) return;

        const records = get().records.filter(r => r.id !== id);
        await recordsStorage.setAll(records);
        set({ records });
      },

      getMonthlySummary: (year: number, month: number): MonthlySummary => {
        const monthRecords = get().records.filter(r => {
          const date = new Date(r.date);
          return date.getFullYear() === year && date.getMonth() === month;
        });

        const categoryBreakdown = {} as Record<Category, number>;
        const dailySpending: Record<string, number> = {};
        const overspentCategories: Category[] = [];

        CATEGORIES.forEach(c => {
          categoryBreakdown[c.key] = 0;
        });

        monthRecords.forEach(r => {
          categoryBreakdown[r.category] = (categoryBreakdown[r.category] || 0) + r.amount;
          const dateKey = new Date(r.date).toISOString().split('T')[0];
          dailySpending[dateKey] = (dailySpending[dateKey] || 0) + r.amount;
        });

        const budgets = useBudgetStore.getState().budgets;
        const settings = useSettingsStore.getState().settings;
        
        Object.entries(categoryBreakdown).forEach(([category, spent]) => {
          const budget = budgets.find(b => b.category === category as Category);
          if (budget && spent > budget.limit) {
            overspentCategories.push(category as Category);
          }
        });

        return {
          totalSpent: Object.values(categoryBreakdown).reduce((s, v) => s + v, 0),
          totalBudget: budgets.reduce((s, b) => s + b.limit, 0),
          categoryBreakdown,
          dailySpending,
          overspentCategories,
        };
      },

      getTodaySpent: () => {
        const today = new Date().toISOString().split('T')[0];
        return get().records
          .filter(r => r.date.startsWith(today))
          .reduce((s, r) => s + r.amount, 0);
      },

      exportToCSV: (records?: ExpenseRecord[], filterSummary?: FilterSummary) => {
        const data = records || get().records;
        const csv = exportRecordsToCSV(data, filterSummary);
        const date = new Date().toISOString().split('T')[0];
        downloadCSV(csv, `消费记录_${date}.csv`);
      },
    }),
    {
      name: 'records-storage',
      partialize: (state) => ({ records: state.records }),
    }
  )
);
