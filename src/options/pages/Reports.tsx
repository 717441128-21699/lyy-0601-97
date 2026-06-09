import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Download, AlertTriangle, Filter, CreditCard, Store, Wallet, Clock, CheckCircle2 } from 'lucide-react';
import { CategoryIcon } from '../../shared/components/CategoryIcon';
import { ProgressBar } from '../../shared/components/ProgressBar';
import { useRecordsStore } from '../../shared/store/recordsStore';
import { useBudgetStore } from '../../shared/store/budgetStore';
import { formatCurrency } from '../../shared/utils/calculator';
import { CATEGORIES, PLATFORMS, PAYMENT_METHODS, getPlatformInfo, getPaymentMethodInfo } from '../../shared/constants/categories';
import type { Category, Platform, PaymentMethod, ExpenseRecord } from '../../shared/types';

interface FilterSummary {
  category: string;
  dateRange: string;
  platform: string;
  paymentMethod: string;
  installment: string;
  source: string;
}

const Reports: React.FC = () => {
  const { records, getMonthlySummary, exportToCSV } = useRecordsStore();
  const { getMonthBudgets } = useBudgetStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'week' | 'custom'>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [platformFilter, setPlatformFilter] = useState<Platform | 'all'>('all');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<PaymentMethod | 'all'>('all');
  const [installmentFilter, setInstallmentFilter] = useState<'all' | 'yes' | 'no'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'pending' | 'direct'>('all');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
  const summary = useMemo(() => getMonthlySummary(year, month), [year, month, getMonthlySummary]);
  const monthBudgets = getMonthBudgets(monthKey);

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    const next = new Date(year, month + 1, 1);
    if (next <= new Date()) {
      setCurrentDate(next);
    }
  };

  const categoryData = useMemo(() => {
    return CATEGORIES.map(cat => ({
      ...cat,
      spent: summary.categoryBreakdown[cat.key] || 0,
      budget: monthBudgets.find(b => b.category === cat.key)?.limit || 0,
    })).filter(c => c.spent > 0 || c.budget > 0).sort((a, b) => b.spent - a.spent);
  }, [summary, monthBudgets]);

  const maxSpent = Math.max(...categoryData.map(c => c.spent), 1);
  const totalSpent = summary.totalSpent;
  const totalBudget = summary.totalBudget || 1;

  const dailyData = useMemo(() => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return { day, spent: summary.dailySpending[dateKey] || 0 };
    });
  }, [summary, year, month]);

  const maxDaily = Math.max(...dailyData.map(d => d.spent), 1);

  const monthRecords = useMemo(() => {
    return records.filter(r => {
      const date = new Date(r.date);
      if (date.getFullYear() !== year || date.getMonth() !== month) return false;
      
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      
      if (dateFilter === 'week') {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        if (date < oneWeekAgo) return false;
      } else if (dateFilter === 'custom' && customStartDate && customEndDate) {
        const start = new Date(customStartDate);
        const end = new Date(customEndDate);
        end.setHours(23, 59, 59);
        if (date < start || date > end) return false;
      }
      
      if (platformFilter !== 'all' && r.platform !== platformFilter) return false;
      
      if (paymentMethodFilter !== 'all' && r.paymentMethod !== paymentMethodFilter) return false;
      
      if (installmentFilter === 'yes' && !r.installmentMonths) return false;
      if (installmentFilter === 'no' && r.installmentMonths) return false;
      
      if (sourceFilter !== 'all' && r.source !== sourceFilter) return false;
      
      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [records, year, month, categoryFilter, dateFilter, customStartDate, customEndDate, platformFilter, paymentMethodFilter, installmentFilter, sourceFilter]);

  const filteredTotal = useMemo(() => {
    return monthRecords.reduce((sum, r) => sum + r.amount, 0);
  }, [monthRecords]);

  const hasActiveFilters = useMemo(() => {
    return categoryFilter !== 'all' || dateFilter !== 'all' || platformFilter !== 'all' || 
           paymentMethodFilter !== 'all' || installmentFilter !== 'all' || sourceFilter !== 'all';
  }, [categoryFilter, dateFilter, platformFilter, paymentMethodFilter, installmentFilter, sourceFilter]);

  const filterSummary = useMemo((): FilterSummary => {
    return {
      category: categoryFilter === 'all' ? '全部分类' : CATEGORIES.find(c => c.key === categoryFilter)?.name || '',
      dateRange: dateFilter === 'all' ? '全部时间' : dateFilter === 'week' ? '最近7天' : `${customStartDate || '...'} 至 ${customEndDate || '...'}`,
      platform: platformFilter === 'all' ? '全部平台' : getPlatformInfo(platformFilter).name,
      paymentMethod: paymentMethodFilter === 'all' ? '全部支付方式' : getPaymentMethodInfo(paymentMethodFilter).name,
      installment: installmentFilter === 'all' ? '全部' : installmentFilter === 'yes' ? '分期订单' : '非分期订单',
      source: sourceFilter === 'all' ? '全部来源' : sourceFilter === 'pending' ? '冷静期确认' : '直接记账',
    };
  }, [categoryFilter, dateFilter, customStartDate, customEndDate, platformFilter, paymentMethodFilter, installmentFilter, sourceFilter]);

  const handleExport = () => {
    exportToCSV(monthRecords, filterSummary);
  };

  const resetFilters = () => {
    setCategoryFilter('all');
    setDateFilter('all');
    setCustomStartDate('');
    setCustomEndDate('');
    setPlatformFilter('all');
    setPaymentMethodFilter('all');
    setInstallmentFilter('all');
    setSourceFilter('all');
  };

  const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={prevMonth}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-600"
          >
            <ChevronLeft size={20} />
          </button>
          <h2 className="text-xl font-bold text-slate-800 font-display">
            {year}年 {monthNames[month]}
          </h2>
          <button
            onClick={nextMonth}
            disabled={month === new Date().getMonth() && year === new Date().getFullYear()}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-600 disabled:opacity-30"
          >
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="flex-1 sm:flex-none px-4 py-2 border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
            >
              重置筛选
            </button>
          )}
          <button
            onClick={handleExport}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-sm hover:shadow-md"
          >
            <Download size={18} />
            导出 ({monthRecords.length}笔)
          </button>
        </div>
      </div>

      <div className="card p-4 bg-slate-50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-slate-500" />
            <span className="text-sm font-medium text-slate-700">筛选条件</span>
            {hasActiveFilters && (
              <span className="text-xs text-primary-600 bg-primary-100 px-2 py-0.5 rounded-full">
                已筛选 · {formatCurrency(filteredTotal)}
              </span>
            )}
          </div>
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="text-xs text-slate-500 hover:text-primary-600 transition-colors"
          >
            {showAdvancedFilters ? '收起高级筛选' : '展开高级筛选'}
          </button>
        </div>
        
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[150px]">
            <label className="block text-xs font-medium text-slate-600 mb-1">消费分类</label>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value as Category | 'all')}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
            >
              <option value="all">全部分类</option>
              {CATEGORIES.map(cat => (
                <option key={cat.key} value={cat.key}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-xs font-medium text-slate-600 mb-1">时间范围</label>
            <select
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value as 'all' | 'week' | 'custom')}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
            >
              <option value="all">全部时间</option>
              <option value="week">最近7天</option>
              <option value="custom">自定义范围</option>
            </select>
          </div>
        </div>

        {dateFilter === 'custom' && (
          <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-slate-200">
            <div className="flex-1 min-w-[120px]">
              <label className="block text-xs font-medium text-slate-600 mb-1">开始日期</label>
              <input
                type="date"
                value={customStartDate}
                onChange={e => setCustomStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
              />
            </div>
            <div className="flex-1 min-w-[120px]">
              <label className="block text-xs font-medium text-slate-600 mb-1">结束日期</label>
              <input
                type="date"
                value={customEndDate}
                onChange={e => setCustomEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
              />
            </div>
          </div>
        )}

        {showAdvancedFilters && (
          <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-slate-200">
            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                <Store size={12} /> 购物平台
              </label>
              <select
                value={platformFilter}
                onChange={e => setPlatformFilter(e.target.value as Platform | 'all')}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
              >
                <option value="all">全部平台</option>
                {PLATFORMS.map(p => (
                  <option key={p.key} value={p.key}>{p.name}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                <Wallet size={12} /> 支付方式
              </label>
              <select
                value={paymentMethodFilter}
                onChange={e => setPaymentMethodFilter(e.target.value as PaymentMethod | 'all')}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
              >
                <option value="all">全部支付方式</option>
                {PAYMENT_METHODS.map(p => (
                  <option key={p.key} value={p.key}>{p.name}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                <CreditCard size={12} /> 是否分期
              </label>
              <select
                value={installmentFilter}
                onChange={e => setInstallmentFilter(e.target.value as 'all' | 'yes' | 'no')}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
              >
                <option value="all">全部</option>
                <option value="yes">分期订单</option>
                <option value="no">非分期订单</option>
              </select>
            </div>
            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                <CheckCircle2 size={12} /> 订单来源
              </label>
              <select
                value={sourceFilter}
                onChange={e => setSourceFilter(e.target.value as 'all' | 'pending' | 'direct')}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
              >
                <option value="all">全部来源</option>
                <option value="pending">冷静期确认</option>
                <option value="direct">直接记账</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-5 bg-gradient-to-br from-primary-50 to-primary-100/50">
          <p className="text-sm text-primary-600 mb-1">总支出</p>
          <p className="text-3xl font-bold font-mono text-primary-800">
            {formatCurrency(totalSpent)}
          </p>
          <p className="text-xs text-primary-500 mt-2">共 {monthRecords.length} 笔消费</p>
        </div>
        <div className="card p-5 bg-gradient-to-br from-success-50 to-success-100/50">
          <p className="text-sm text-success-600 mb-1">总预算</p>
          <p className="text-3xl font-bold font-mono text-success-700">
            {formatCurrency(totalBudget)}
          </p>
          <p className="text-xs text-success-500 mt-2">
            剩余 {formatCurrency(Math.max(0, totalBudget - totalSpent))}
          </p>
        </div>
        <div className={`card p-5 ${summary.overspentCategories.length > 0 ? 'bg-gradient-to-br from-danger-50 to-danger-100/50' : 'bg-gradient-to-br from-slate-50 to-slate-100/50'}`}>
          <p className={`text-sm mb-1 ${summary.overspentCategories.length > 0 ? 'text-danger-600' : 'text-slate-600'}`}>
            超支类别
          </p>
          <p className={`text-3xl font-bold font-mono ${summary.overspentCategories.length > 0 ? 'text-danger-600' : 'text-slate-700'}`}>
            {summary.overspentCategories.length}
          </p>
          <p className={`text-xs mt-2 ${summary.overspentCategories.length > 0 ? 'text-danger-500' : 'text-slate-500'}`}>
            {summary.overspentCategories.length > 0 ? '需要注意控制消费' : '消费状况良好'}
          </p>
        </div>
      </div>

      {summary.overspentCategories.length > 0 && (
        <div className="card p-4 bg-danger-50 border-danger-200 flex items-start gap-3">
          <AlertTriangle className="text-danger-500 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <p className="font-medium text-danger-800">超支提醒</p>
            <p className="text-sm text-danger-600">
              以下类别已超支：
              {summary.overspentCategories.map(cat => CATEGORIES.find(c => c.key === cat)?.name).join('、')}
            </p>
          </div>
        </div>
      )}

      <div className="card p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">品类消费分析</h3>
        <div className="space-y-4">
          {categoryData.map((cat, index) => (
            <div key={cat.key} className="flex items-center gap-4" style={{ animationDelay: `${index * 0.05}s` }}>
              <CategoryIcon category={cat.key as Category} size={20} showBackground />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-slate-700">{cat.name}</span>
                  <span className="text-sm font-mono text-slate-600">
                    {formatCurrency(cat.spent)}
                    {cat.budget > 0 && <span className="text-slate-400"> / {formatCurrency(cat.budget)}</span>}
                  </span>
                </div>
                {cat.budget > 0 ? (
                  <ProgressBar value={cat.spent} max={cat.budget} showLabel={false} height={6} />
                ) : (
                  <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-full transition-all duration-500"
                      style={{ width: `${(cat.spent / maxSpent) * 100}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
          {categoryData.length === 0 && (
            <div className="text-center py-8 text-slate-500">
              本月暂无消费记录
            </div>
          )}
        </div>
      </div>

      <div className="card p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">每日消费趋势</h3>
        <div className="flex items-end gap-1 h-40 px-2">
          {dailyData.map((day, index) => (
            <div key={index} className="flex-1 flex flex-col items-center gap-1">
              <div
                className={`w-full rounded-t transition-all duration-500 ${
                  day.spent > maxDaily * 0.8 ? 'bg-danger-400' :
                  day.spent > maxDaily * 0.5 ? 'bg-warning-400' : 'bg-primary-400'
                }`}
                style={{
                  height: `${Math.max((day.spent / maxDaily) * 100, day.spent > 0 ? 4 : 0)}%`,
                  animationDelay: `${index * 0.02}s`,
                }}
                title={`${day.day}日: ${formatCurrency(day.spent)}`}
              />
              <span className="text-[10px] text-slate-400">
                {day.day % 5 === 0 || day.day === dailyData.length ? day.day : ''}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-800">消费明细</h3>
          {hasActiveFilters && (
            <span className="text-xs text-slate-500">
              显示 {monthRecords.length} 条记录 · 合计 {formatCurrency(filteredTotal)}
            </span>
          )}
        </div>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {monthRecords.map((record, index) => {
            const catInfo = CATEGORIES.find(c => c.key === record.category)!;
            const platInfo = getPlatformInfo(record.platform);
            const payInfo = getPaymentMethodInfo(record.paymentMethod);
            return (
              <div
                key={record.id}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors"
                style={{ animationDelay: `${index * 0.02}s` }}
              >
                <CategoryIcon category={record.category} size={18} showBackground />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">{record.name}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="text-xs text-slate-500">
                      <Clock size={10} className="inline mr-1" />
                      {new Date(record.date).toLocaleDateString('zh-CN')}
                    </span>
                    <span className="text-xs px-2 py-0.5 bg-slate-100 rounded-full text-slate-600">
                      {catInfo.name}
                    </span>
                    {record.platform && (
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: platInfo.color + '15', color: platInfo.color }}>
                        {platInfo.name}
                      </span>
                    )}
                    {record.paymentMethod && (
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: payInfo.color + '15', color: payInfo.color }}>
                        {payInfo.name}
                      </span>
                    )}
                    {record.installmentMonths && (
                      <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full">
                        {record.installmentMonths}期分期
                      </span>
                    )}
                    {record.source === 'pending' && (
                      <span className="text-xs px-2 py-0.5 bg-success-100 text-success-700 rounded-full">
                        冷静期确认
                      </span>
                    )}
                    {record.notes && (
                      <span className="text-xs text-slate-400 truncate max-w-[150px]">
                        备注: {record.notes}
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-sm font-mono font-semibold text-slate-700 flex-shrink-0">
                  -{formatCurrency(record.amount)}
                </span>
              </div>
            );
          })}
          {monthRecords.length === 0 && (
            <div className="text-center py-8 text-slate-500">
              没有符合筛选条件的消费记录
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
