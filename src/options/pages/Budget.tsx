import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { BudgetRing } from '../../shared/components/BudgetRing';
import { ProgressBar } from '../../shared/components/ProgressBar';
import { CategoryIcon } from '../../shared/components/CategoryIcon';
import { useBudgetStore, useTotalBudget } from '../../shared/store/budgetStore';
import { formatCurrency } from '../../shared/utils/calculator';
import { CATEGORIES } from '../../shared/constants/categories';
import type { Category, Budget } from '../../shared/types';

interface BudgetModalProps {
  editingBudget: Budget | null;
  formData: { category: Category; limit: string };
  errors: Record<string, string>;
  availableCategories: typeof CATEGORIES;
  onClose: () => void;
  onFormChange: (data: { category: Category; limit: string }) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const BudgetModal: React.FC<BudgetModalProps> = ({
  editingBudget,
  formData,
  errors,
  availableCategories,
  onClose,
  onFormChange,
  onSubmit,
}) => (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-bounce-in">
      <div className="flex items-center justify-between p-6 border-b border-slate-200">
        <h3 className="text-lg font-semibold text-slate-800">
          {editingBudget ? '编辑预算' : '添加预算'}
        </h3>
        <button
          onClick={onClose}
          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <X size={20} />
        </button>
      </div>
      <form onSubmit={onSubmit} className="p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">消费类别</label>
          <select
            value={formData.category}
            onChange={(e) => onFormChange({ ...formData, category: e.target.value as Category })}
            className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500
              ${errors.category ? 'border-danger-500' : 'border-slate-300'}`}
            disabled={!!editingBudget}
          >
            <option value="">请选择类别</option>
            {availableCategories.map(cat => (
              <option key={cat.key} value={cat.key}>{cat.name}</option>
            ))}
          </select>
          {errors.category && <p className="mt-1 text-sm text-danger-500">{errors.category}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">预算金额 (元)</label>
          <input
            type="number"
            value={formData.limit}
            onChange={(e) => onFormChange({ ...formData, limit: e.target.value })}
            placeholder="请输入预算金额"
            className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500
              ${errors.limit ? 'border-danger-500' : 'border-slate-300'}`}
            min="0"
            step="0.01"
          />
          {errors.limit && <p className="mt-1 text-sm text-danger-500">{errors.limit}</p>}
        </div>
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg
                       hover:bg-slate-50 transition-colors font-medium"
          >
            取消
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2.5 bg-primary-600 text-white rounded-lg
                       hover:bg-primary-700 transition-colors font-medium"
          >
            {editingBudget ? '保存修改' : '添加预算'}
          </button>
        </div>
      </form>
    </div>
  </div>
);

function getMonthKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

const Budget: React.FC = () => {
  const { getMonthBudgets, addBudget, updateBudget, deleteBudget, currentMonth, setCurrentMonth, copyBudgetsFromMonth } = useBudgetStore();
  const monthBudgets = getMonthBudgets(currentMonth);
  const { totalBudget, totalSpent, remaining } = useTotalBudget(currentMonth);
  const [showModal, setShowModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [formData, setFormData] = useState({ category: '' as Category, limit: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [viewDate, setViewDate] = useState(new Date());
  
  const changeMonth = (delta: number) => {
    const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + delta, 1);
    setViewDate(newDate);
    const newMonth = getMonthKey(newDate);
    setCurrentMonth(newMonth);
    
    const budgets = useBudgetStore.getState().budgets;
    const hasBudgets = budgets.some(b => b.month === newMonth);
    if (!hasBudgets && budgets.length > 0) {
      const prevMonth = getMonthKey(new Date(newDate.getFullYear(), newDate.getMonth() - 1, 1));
      const hasPrevBudgets = budgets.some(b => b.month === prevMonth);
      if (hasPrevBudgets && confirm('是否复制上个月的预算设置到本月？')) {
        copyBudgetsFromMonth(prevMonth, newMonth);
      }
    }
  };

  const openAddModal = () => {
    setEditingBudget(null);
    setFormData({ category: '' as Category, limit: '' });
    setErrors({});
    setShowModal(true);
  };

  const openEditModal = (budget: Budget) => {
    setEditingBudget(budget);
    setFormData({ category: budget.category, limit: budget.limit.toString() });
    setErrors({});
    setShowModal(true);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.category) newErrors.category = '请选择消费类别';
    if (!formData.limit || parseFloat(formData.limit) <= 0) newErrors.limit = '请输入有效的预算金额';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    const limit = parseFloat(formData.limit);
    if (editingBudget) {
      await updateBudget(editingBudget.id, limit);
    } else {
      await addBudget(formData.category, limit, currentMonth);
    }
    setShowModal(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('确定要删除这个预算吗？')) {
      await deleteBudget(id);
    }
  };

  const availableCategories = CATEGORIES.filter(
    c => !monthBudgets.find(b => b.category === c.key) || c.key === editingBudget?.category
  );

  const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
  const isCurrentMonth = getMonthKey(viewDate) === getMonthKey();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => changeMonth(-1)}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-600"
          >
            <ChevronLeft size={20} />
          </button>
          <h2 className="text-xl font-bold text-slate-800 font-display">
            {viewDate.getFullYear()}年 {monthNames[viewDate.getMonth()]}
            {isCurrentMonth && <span className="ml-2 text-sm bg-primary-100 text-primary-600 px-2 py-0.5 rounded-full">本月</span>}
          </h2>
          <button
            onClick={() => changeMonth(1)}
            disabled={isCurrentMonth}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-600 disabled:opacity-30"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="card p-6 bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium text-primary-100 mb-1">{isCurrentMonth ? '本月' : ''}预算总览</h2>
            <p className={`text-4xl font-bold font-mono ${remaining >= 0 ? 'text-white' : 'text-danger-300'}`}>
              {formatCurrency(remaining)}
            </p>
            <p className="text-sm text-primary-200 mt-1">剩余可用</p>
            <div className="flex gap-6 mt-4">
              <div>
                <p className="text-xs text-primary-300">总预算</p>
                <p className="text-lg font-mono font-semibold">{formatCurrency(totalBudget)}</p>
              </div>
              <div>
                <p className="text-xs text-primary-300">已使用</p>
                <p className="text-lg font-mono font-semibold">{formatCurrency(totalSpent)}</p>
              </div>
            </div>
          </div>
          <BudgetRing spent={totalSpent} total={totalBudget} size={180} strokeWidth={14} />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-800">分类预算</h3>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg
                     hover:bg-primary-700 transition-colors shadow-sm hover:shadow-md"
        >
          <Plus size={18} />
          添加预算
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {monthBudgets.map((budget, index) => {
          const info = CATEGORIES.find(c => c.key === budget.category)!;
          const percentage = (budget.spent / budget.limit) * 100;
          const isOverspent = percentage >= 100;
          const isWarning = percentage >= 80 && percentage < 100;

          return (
            <div
              key={budget.id}
              className={`card p-5 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5
                ${isOverspent ? 'border-danger-200 bg-danger-50/30' : isWarning ? 'border-warning-200 bg-warning-50/30' : ''}`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <CategoryIcon category={budget.category} size={24} showBackground />
                  <div>
                    <h4 className="font-medium text-slate-800">{info.name}</h4>
                    <p className="text-xs text-slate-500">
                      {formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditModal(budget)}
                    className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(budget.id)}
                    className="p-2 text-slate-400 hover:text-danger-600 hover:bg-danger-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <ProgressBar
                value={budget.spent}
                max={budget.limit}
                label="使用进度"
                height={8}
              />
              <div className="flex justify-between mt-2 text-xs">
                <span className={`font-medium ${isOverspent ? 'text-danger-600' : isWarning ? 'text-warning-600' : 'text-success-600'}`}>
                  {isOverspent ? `超支 ${formatCurrency(budget.spent - budget.limit)}` : `剩余 ${formatCurrency(budget.limit - budget.spent)}`}
                </span>
              </div>
            </div>
          );
        })}

        {monthBudgets.length === 0 && (
          <div className="md:col-span-2 card p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
              <Plus size={32} className="text-slate-400" />
            </div>
            <p className="text-slate-600 font-medium mb-2">还没有设置预算</p>
            <p className="text-sm text-slate-500 mb-4">点击上方按钮，为每个消费类别设置预算上限</p>
            <button
              onClick={openAddModal}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              设置第一个预算
            </button>
          </div>
        )}
      </div>

      {showModal && (
        <BudgetModal
          editingBudget={editingBudget}
          formData={formData}
          errors={errors}
          availableCategories={availableCategories}
          onClose={() => setShowModal(false)}
          onFormChange={setFormData}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
};

export default Budget;
