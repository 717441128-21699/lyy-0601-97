import React, { useEffect, useState } from 'react';
import { NavTabs } from '../shared/components/NavTabs';
import { useBudgetStore } from '../shared/store/budgetStore';
import { useItemsStore } from '../shared/store/itemsStore';
import { useRecordsStore } from '../shared/store/recordsStore';
import { useSettingsStore } from '../shared/store/settingsStore';
import Budget from './pages/Budget';
import PendingItems from './pages/PendingItems';
import Records from './pages/Records';
import Wishlist from './pages/Wishlist';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('budget');
  const [isLoaded, setIsLoaded] = useState(false);
  const { loadBudgets } = useBudgetStore();
  const { loadItems } = useItemsStore();
  const { loadRecords } = useRecordsStore();
  const { loadSettings } = useSettingsStore();

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash) {
      setActiveTab(hash);
      window.history.replaceState(null, '', `#${hash}`);
    } else {
      const savedTab = localStorage.getItem('activeTab');
      if (savedTab) {
        setActiveTab(savedTab);
        window.location.hash = savedTab;
      } else {
        window.location.hash = 'budget';
      }
    }

    const handleHashChange = () => {
      const newHash = window.location.hash.slice(1);
      if (newHash && newHash !== activeTab) {
        setActiveTab(newHash);
        localStorage.setItem('activeTab', newHash);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [activeTab]);

  useEffect(() => {
    const loadAll = async () => {
      await Promise.all([
        loadBudgets(),
        loadItems(),
        loadRecords(),
        loadSettings(),
      ]);
      setIsLoaded(true);
    };
    loadAll();
  }, [loadBudgets, loadItems, loadRecords, loadSettings]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    localStorage.setItem('activeTab', tab);
    window.location.hash = tab;
  };

  const renderPage = () => {
    if (!isLoaded) {
      return (
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600" />
        </div>
      );
    }

    switch (activeTab) {
      case 'budget':
        return <Budget />;
      case 'pending':
        return <PendingItems />;
      case 'records':
        return <Records />;
      case 'wishlist':
        return <Wishlist />;
      case 'reports':
        return <Reports />;
      case 'settings':
        return <Settings />;
      default:
        return <Budget />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-primary-50/30 to-slate-50">
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold font-display text-primary-900">智慧记账</h1>
              <p className="text-sm text-slate-500">理性消费，从每一笔开始</p>
            </div>
          </div>
          <NavTabs activeTab={activeTab} onTabChange={handleTabChange} />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="animate-fade-in-up">
          {renderPage()}
        </div>
      </main>
    </div>
  );
};

export default App;
