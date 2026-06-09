import React, { useEffect, useState } from 'react';
import { Wallet, Plus, Receipt, Clock, ExternalLink, Settings, Heart, Bell, ListChecks } from 'lucide-react';
import { BudgetRing } from '../shared/components/BudgetRing';
import { ProgressBar } from '../shared/components/ProgressBar';
import { useBudgetStore, useTotalBudget } from '../shared/store/budgetStore';
import { useRecordsStore } from '../shared/store/recordsStore';
import { useItemsStore, useCoolingCount } from '../shared/store/itemsStore';
import { useSettingsStore } from '../shared/store/settingsStore';
import { formatCurrency } from '../shared/utils/calculator';
import { getCategoryInfo } from '../shared/constants/categories';

const App: React.FC = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const { totalBudget, totalSpent, remaining } = useTotalBudget();
  const { budgets, loadBudgets } = useBudgetStore();
  const { records, loadRecords, getTodaySpent } = useRecordsStore();
  const { loadItems, pendingItems } = useItemsStore();
  const { loadSettings } = useSettingsStore();
  const coolingCount = useCoolingCount();
  const todaySpent = getTodaySpent();

  useEffect(() => {
    const loadAll = async () => {
      await Promise.all([
        loadBudgets(),
        loadRecords(),
        loadItems(),
        loadSettings(),
      ]);
      setIsLoaded(true);
    };
    loadAll();
  }, []);

  const openOptions = (tab?: string) => {
    const targetTab = tab || 'budget';
    localStorage.setItem('activeTab', targetTab);
    
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.tabs.create({ url: `options/index.html#${targetTab}` });
    } else {
      window.open(`options/index.html#${targetTab}`, '_blank');
    }
  };

  const pendingItemsList = pendingItems.filter(i => i.status === 'pending').slice(0, 3);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-[520px]">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-200 border-t-primary-600" />
      </div>
    );
  }

  const hasBudget = totalBudget > 0;

  return (
    <div className="h-[520px] bg-gradient-to-b from-slate-50 to-white overflow-hidden flex flex-col">
      <header className="px-4 pt-4 pb-2 flex items-center justify-between animate-stagger">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
            <Wallet size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-display text-primary-800">智慧记账</h1>
            <p className="text-xs text-slate-500">理性消费助手</p>
          </div>
        </div>
        <button
          onClick={() => openOptions('settings')}
          className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <Settings size={18} className="text-slate-500" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-4">
        <div className="card animate-stagger animate-stagger-1">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-slate-500">本月预算</p>
              {hasBudget ? (
                <p className={`text-2xl font-bold font-mono ${
                  remaining >= 0 ? 'text-slate-800' : 'text-danger-500 animate-flash-red'
                }`}>
                  {formatCurrency(remaining)}
                </p>
              ) : (
                <button
                  onClick={() => openOptions('budget')}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
                >
                  设置本月预算 <Plus size={14} />
                </button>
              )}
            </div>
            {hasBudget && (
              <BudgetRing spent={totalSpent} total={totalBudget} size={90} strokeWidth={10} />
            )}
          </div>
          
          {hasBudget && (
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs text-slate-500">今日消费</p>
                <p className="text-lg font-bold font-mono text-slate-700">
                  {formatCurrency(todaySpent)}
                </p>
              </div>
              <div className="bg-warning-50 rounded-lg p-3">
                <p className="text-xs text-slate-500">冷静期中</p>
                <p className="text-lg font-bold font-mono text-warning-600">
                  {coolingCount} 件
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 animate-stagger animate-stagger-2">
          <button
            onClick={() => openOptions('records')}
            className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-slate-200
                       hover:border-primary-300 hover:shadow-md transition-all duration-200 group"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-100 to-primary-200
                            flex items-center justify-center group-hover:scale-110 transition-transform">
              <Plus size={22} className="text-primary-600" />
            </div>
            <span className="text-xs font-medium text-slate-600">消费记录</span>
          </button>
          
          <button
            onClick={() => openOptions('pending')}
            className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-slate-200
                       hover:border-warning-300 hover:shadow-md transition-all duration-200 group"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-warning-100 to-warning-200
                            flex items-center justify-center group-hover:scale-110 transition-transform">
              <Clock size={22} className="text-warning-600" />
            </div>
            <span className="text-xs font-medium text-slate-600">商品暂存</span>
          </button>
          
          <button
            onClick={() => openOptions('reports')}
            className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-slate-200
                       hover:border-success-300 hover:shadow-md transition-all duration-200 group"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-success-100 to-success-200
                            flex items-center justify-center group-hover:scale-110 transition-transform">
              <Receipt size={22} className="text-success-600" />
            </div>
            <span className="text-xs font-medium text-slate-600">月度报表</span>
          </button>

          <button
            onClick={() => openOptions('wishlist')}
            className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-slate-200
                       hover:border-pink-300 hover:shadow-md transition-all duration-200 group"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-100 to-pink-200
                            flex items-center justify-center group-hover:scale-110 transition-transform">
              <Heart size={22} className="text-pink-600" />
            </div>
            <span className="text-xs font-medium text-slate-600">愿望清单</span>
          </button>
          
          <button
            onClick={() => openOptions('budget')}
            className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-slate-200
                       hover:border-purple-300 hover:shadow-md transition-all duration-200 group"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-100 to-purple-200
                            flex items-center justify-center group-hover:scale-110 transition-transform">
              <Wallet size={22} className="text-purple-600" />
            </div>
            <span className="text-xs font-medium text-slate-600">预算设置</span>
          </button>
          
          <button
            onClick={() => openOptions('settings')}
            className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-slate-200
                       hover:border-orange-300 hover:shadow-md transition-all duration-200 group"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-100 to-orange-200
                            flex items-center justify-center group-hover:scale-110 transition-transform">
              <Bell size={22} className="text-orange-600" />
            </div>
            <span className="text-xs font-medium text-slate-600">提醒规则</span>
          </button>
        </div>

        {pendingItemsList.length > 0 && (
          <div className="animate-stagger animate-stagger-3">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-slate-700">冷静期中的商品</h2>
              <button
                onClick={() => openOptions('pending')}
                className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                全部 <ExternalLink size={12} />
              </button>
            </div>
            <div className="space-y-2">
              {pendingItemsList.map((item, idx) => {
                const categoryInfo = getCategoryInfo(item.category);
                const isExpired = new Date(item.coolUntil) <= new Date();
                
                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3 p-3 bg-white rounded-lg border ${
                      isExpired ? 'border-danger-200 bg-danger-50/50' : 'border-slate-200'
                    } transition-all hover:shadow-sm`}
                    style={{ animationDelay: `${(idx + 3) * 0.1}s` }}
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-12 h-12 rounded-lg object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div
                        className="w-12 h-12 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${categoryInfo.color}15` }}
                      >
                        <span className="text-lg" style={{ color: categoryInfo.color }}>
                          {categoryInfo.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatCurrency(item.price)}
                      </p>
                    </div>
                    <div className={`text-xs font-medium px-2 py-1 rounded-full ${
                      isExpired 
                        ? 'bg-danger-100 text-danger-600' 
                        : 'bg-warning-100 text-warning-600'
                    }`}>
                      {isExpired ? '可确认' : '冷静中'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {budgets.length > 0 && (
          <div className="animate-stagger animate-stagger-4">
            <h2 className="text-sm font-semibold text-slate-700 mb-2">分类预算</h2>
            <div className="space-y-3">
              {budgets.slice(0, 4).map((budget, idx) => {
                const info = getCategoryInfo(budget.category);
                return (
                  <div key={budget.id} className="card py-3">
                    <div className="flex items-center gap-2 mb-2">
                      <div
                        className="w-6 h-6 rounded-md flex items-center justify-center"
                        style={{ backgroundColor: `${info.color}20` }}
                      >
                        <span className="text-xs" style={{ color: info.color }}>
                          {info.name.charAt(0)}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-slate-700">{info.name}</span>
                      <span className="ml-auto text-xs font-mono text-slate-500">
                        {formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}
                      </span>
                    </div>
                    <ProgressBar
                      value={budget.spent}
                      max={budget.limit}
                      height={6}
                      showLabel={false}
                      animated={false}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <button
          onClick={() => openOptions()}
          className="w-full py-3 text-sm text-primary-600 hover:text-primary-700 
                     hover:bg-primary-50 rounded-lg transition-colors font-medium
                     flex items-center justify-center gap-2 animate-stagger animate-stagger-5"
        >
          打开完整功能 <ExternalLink size={14} />
        </button>
      </div>
    </div>
  );
};

export default App;
