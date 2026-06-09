import React, { useState } from 'react';
import { Clock, AlertTriangle, Percent, Scan, Bell } from 'lucide-react';
import { useSettingsStore } from '../../shared/store/settingsStore';
import { INSTALLMENT_OPTIONS } from '../../shared/constants/categories';
import type { InstallmentRate } from '../../shared/types';

interface SettingCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
}

const SettingCard: React.FC<SettingCardProps> = ({ icon: Icon, title, description, children }) => (
  <div className="card p-6">
    <div className="flex items-start gap-4 mb-5">
      <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
        <Icon size={20} className="text-primary-600" />
      </div>
      <div>
        <h3 className="font-semibold text-slate-800">{title}</h3>
        <p className="text-sm text-slate-500 mt-0.5">{description}</p>
      </div>
    </div>
    {children}
  </div>
);

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ checked, onChange, label }) => (
  <div className="flex items-center justify-between">
    <span className="text-sm text-slate-700">{label}</span>
    <button onClick={() => onChange(!checked)}
      className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${checked ? 'bg-primary-600' : 'bg-slate-300'}`}>
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-200 ${checked ? 'translate-x-6' : ''}`} />
    </button>
  </div>
);

interface SliderInputProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  formatLabel?: (value: number) => string;
  showValue?: boolean;
}

const SliderInput: React.FC<SliderInputProps> = ({ value, min, max, step = 1, onChange, formatLabel, showValue = true }) => (
  <div>
    <div className="flex items-center justify-between mb-2">
      <span className="text-sm font-medium text-slate-700">{formatLabel ? formatLabel(value) : `${value}`}</span>
      {showValue && <span className="text-sm font-mono font-semibold text-primary-600">{value}</span>}
    </div>
    <input type="range" min={min} max={max} step={step} value={value}
      onChange={e => onChange(parseInt(e.target.value))}
      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary-600" />
    <div className="flex justify-between text-xs text-slate-400 mt-1">
      <span>{formatLabel ? formatLabel(min) : min}</span>
      <span>{formatLabel ? formatLabel(max) : max}</span>
    </div>
  </div>
);

const InstallmentRateTable: React.FC = () => {
  const { settings, updateInstallmentRate } = useSettingsStore();
  const [editingRates, setEditingRates] = useState<Record<number, string>>(
    settings.installmentRates.reduce((acc, r) => ({ ...acc, [r.months]: r.rate.toString() }), {})
  );

  const handleRateChange = (months: number, value: string) => {
    setEditingRates(prev => ({ ...prev, [months]: value }));
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue >= 0) {
      updateInstallmentRate(months, numValue);
    }
  };

  const getDisplayRates = (): InstallmentRate[] => {
    const rates = [...settings.installmentRates];
    INSTALLMENT_OPTIONS.forEach(months => {
      if (!rates.find(r => r.months === months)) {
        rates.push({ months, rate: 0 });
      }
    });
    return rates.sort((a, b) => a.months - b.months);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-200">
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">分期期数</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">年利率 (%)</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">示例 (1万元)</th>
          </tr>
        </thead>
        <tbody>
          {getDisplayRates().map(rate => (
            <tr key={rate.months} className="border-b border-slate-100 last:border-0">
              <td className="py-3 px-4">
                <span className="text-sm font-medium text-slate-700">{rate.months} 期</span>
              </td>
              <td className="py-3 px-4">
                <input type="number" value={editingRates[rate.months] || rate.rate}
                  onChange={e => handleRateChange(rate.months, e.target.value)}
                  className="w-24 px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                  min="0" step="0.1" />
              </td>
              <td className="py-3 px-4">
                <span className="text-sm text-slate-500">
                  总利息约 {((10000 * rate.rate) / 100 * (rate.months / 12)).toFixed(0)} 元
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const CoolingHoursSlider: React.FC = () => {
  const { settings, updateSettings } = useSettingsStore();

  const formatHours = (hours: number) => {
    if (hours < 24) return `${hours}小时`;
    if (hours === 24) return '1天';
    return `${Math.floor(hours / 24)}天${hours % 24}小时`;
  };

  return (
    <SliderInput value={settings.defaultCoolingHours} min={1} max={168}
      formatLabel={formatHours}
      onChange={value => updateSettings({ defaultCoolingHours: value })} />
  );
};

const OverspendThresholdSlider: React.FC = () => {
  const { settings, updateSettings } = useSettingsStore();

  return (
    <SliderInput value={settings.overspendThreshold} min={50} max={100} step={5}
      formatLabel={value => `超支 ${value}% 时提醒`}
      onChange={value => updateSettings({ overspendThreshold: value })} />
  );
};

const ToggleSettings: React.FC = () => {
  const { settings, updateSettings } = useSettingsStore();

  return (
    <div className="space-y-4">
      <ToggleSwitch checked={settings.autoDetectProducts}
        onChange={value => updateSettings({ autoDetectProducts: value })}
        label="自动识别电商页面商品" />
      <ToggleSwitch checked={settings.reminderNotifications}
        onChange={value => updateSettings({ reminderNotifications: value })}
        label="接收消费提醒通知" />
    </div>
  );
};

const Settings: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-800">提醒规则</h2>
        <p className="text-sm text-slate-500 mt-1">个性化配置消费提醒和预算管理规则</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <SettingCard icon={Clock} title="冷静期设置" description="设置默认的商品冷静期时长，帮助你理性消费">
          <CoolingHoursSlider />
        </SettingCard>
        <SettingCard icon={AlertTriangle} title="超支提醒设置" description="当某类消费达到预算的指定百分比时，发送提醒">
          <OverspendThresholdSlider />
        </SettingCard>
        <SettingCard icon={Percent} title="分期参数配置" description="配置不同分期期数的年利率，用于计算分期成本">
          <InstallmentRateTable />
        </SettingCard>
        <SettingCard icon={Scan} title="功能开关" description="控制扩展的各项功能开关">
          <div className="space-y-4">
            <ToggleSettings />
          </div>
        </SettingCard>
      </div>
      <div className="card p-6 bg-gradient-to-br from-primary-50 to-slate-50 border-primary-100">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
            <Bell size={20} className="text-primary-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">设置已自动保存</h3>
            <p className="text-sm text-slate-500 mt-0.5">所有修改都会实时保存到本地，立即生效</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
