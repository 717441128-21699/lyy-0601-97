import React from 'react';
import {
  Wallet,
  Clock,
  Receipt,
  Heart,
  BarChart3,
  Settings,
} from 'lucide-react';

export interface TabItem {
  key: string;
  label: string;
  icon: React.ElementType;
}

export const OPTIONS_TABS: TabItem[] = [
  { key: 'budget', label: '预算设置', icon: Wallet },
  { key: 'pending', label: '商品暂存', icon: Clock },
  { key: 'records', label: '消费记录', icon: Receipt },
  { key: 'wishlist', label: '愿望清单', icon: Heart },
  { key: 'reports', label: '月度报表', icon: BarChart3 },
  { key: 'settings', label: '提醒规则', icon: Settings },
];

interface NavTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  tabs?: TabItem[];
  variant?: 'horizontal' | 'vertical';
}

export const NavTabs: React.FC<NavTabsProps> = ({
  activeTab,
  onTabChange,
  tabs = OPTIONS_TABS,
  variant = 'horizontal',
}) => {
  const baseClass = variant === 'horizontal' 
    ? 'flex gap-1 p-1 bg-slate-100 rounded-xl'
    : 'flex flex-col gap-1 p-2';

  return (
    <nav className={baseClass}>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.key;
        
        return (
          <button
            key={tab.key}
            onClick={() => onTabChange(tab.key)}
            className={`
              flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium
              transition-all duration-200 whitespace-nowrap
              ${isActive 
                ? 'bg-white text-primary-700 shadow-md' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
              }
            `}
          >
            <Icon size={18} strokeWidth={2} />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
