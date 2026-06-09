import React, { useState, useEffect } from 'react';
import { Plus, X, RefreshCw, ShoppingCart, Heart, Trash2, Tag, Percent } from 'lucide-react';
import { CategoryIcon } from '../../shared/components/CategoryIcon';
import { ProgressBar } from '../../shared/components/ProgressBar';
import { useItemsStore } from '../../shared/store/itemsStore';
import { useRecordsStore } from '../../shared/store/recordsStore';
import { useSettingsStore } from '../../shared/store/settingsStore';
import { formatCurrency, calculateInstallment, getRemainingCoolingTime, isCoolingPeriodEnded } from '../../shared/utils/calculator';
import { CATEGORIES, NECESSITY_LEVELS, COOLING_PERIOD_OPTIONS, INSTALLMENT_OPTIONS, getNecessityInfo } from '../../shared/constants/categories';
import type { PendingItem, Category, NecessityLevel } from '../../shared/types';

interface AddItemModalProps {
  show: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<PendingItem, 'id' | 'createdAt' | 'coolUntil' | 'status' | 'purchaseReasons' | 'notPurchaseReasons'>) => void;
  defaultCoolingHours: number;
}

const AddItemModal: React.FC<AddItemModalProps> = ({ show, onClose, onSubmit, defaultCoolingHours }) => {
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    imageUrl: '',
    category: 'other' as Category,
    coolingHours: defaultCoolingHours,
    historicalLow: '',
    couponCode: '',
    couponValue: '',
    necessityLevel: 3 as NecessityLevel,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setFormData(prev => ({ ...prev, coolingHours: defaultCoolingHours }));
  }, [defaultCoolingHours, show]);

  if (!show) return null;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = '请输入商品名称';
    if (!formData.price || parseFloat(formData.price) <= 0) newErrors.price = '请输入有效价格';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...formData,
      price: parseFloat(formData.price),
      historicalLow: formData.historicalLow ? parseFloat(formData.historicalLow) : undefined,
      couponValue: formData.couponValue ? parseFloat(formData.couponValue) : undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-bounce-in">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 sticky top-0 bg-white">
          <h3 className="text-lg font-semibold text-slate-800">添加商品</h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">商品名称</label>
            <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 ${errors.name ? 'border-danger-500' : 'border-slate-300'}`}
              placeholder="请输入商品名称" />
            {errors.name && <p className="mt-1 text-sm text-danger-500">{errors.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">商品价格 (元)</label>
            <input type="number" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })}
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 ${errors.price ? 'border-danger-500' : 'border-slate-300'}`}
              placeholder="0.00" min="0" step="0.01" />
            {errors.price && <p className="mt-1 text-sm text-danger-500">{errors.price}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">商品图片链接</label>
            <input type="url" value={formData.imageUrl} onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
              placeholder="https://..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">商品分类</label>
            <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value as Category })}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500">
              {CATEGORIES.map(cat => <option key={cat.key} value={cat.key}>{cat.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">冷静期时长</label>
            <select value={formData.coolingHours} onChange={e => setFormData({ ...formData, coolingHours: parseInt(e.target.value) })}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500">
              {COOLING_PERIOD_OPTIONS.map(opt => <option key={opt.hours} value={opt.hours}>{opt.label}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">历史低价 (元)</label>
              <input type="number" value={formData.historicalLow} onChange={e => setFormData({ ...formData, historicalLow: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                placeholder="可选" min="0" step="0.01" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">优惠券金额 (元)</label>
              <input type="number" value={formData.couponValue} onChange={e => setFormData({ ...formData, couponValue: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                placeholder="可选" min="0" step="0.01" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">优惠券码</label>
            <input type="text" value={formData.couponCode} onChange={e => setFormData({ ...formData, couponCode: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
              placeholder="可选" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">必要程度</label>
            <div className="flex gap-2">
              {NECESSITY_LEVELS.map(level => (
                <button key={level.level} type="button" onClick={() => setFormData({ ...formData, necessityLevel: level.level })}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${formData.necessityLevel === level.level ? 'text-white shadow-md scale-105' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  style={{ backgroundColor: formData.necessityLevel === level.level ? level.color : undefined }}>
                  {level.level}级
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium">取消</button>
            <button type="submit" className="flex-1 px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium">添加商品</button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface InstallmentCalcProps {
  price: number;
  installmentRates: { months: number; rate: number }[];
}

const InstallmentCalc: React.FC<InstallmentCalcProps> = ({ price, installmentRates }) => {
  const [months, setMonths] = useState(12);
  const rate = installmentRates.find(r => r.months === months)?.rate || 0;
  const result = calculateInstallment(price, months, rate);

  return (
    <div className="bg-slate-50 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Percent size={16} className="text-primary-600" />
        <span className="text-sm font-medium text-slate-700">分期计算器</span>
      </div>
      <div className="mb-3">
        <input type="range" min="0" max="3" value={INSTALLMENT_OPTIONS.indexOf(months)}
          onChange={e => setMonths(INSTALLMENT_OPTIONS[parseInt(e.target.value)])}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary-600" />
        <div className="flex justify-between text-xs text-slate-500 mt-1">
          {INSTALLMENT_OPTIONS.map(opt => <span key={opt}>{opt}期</span>)}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-white rounded-lg p-2">
          <p className="text-xs text-slate-500">每期金额</p>
          <p className="text-lg font-mono font-semibold text-primary-600">{formatCurrency(result.monthlyPayment)}</p>
        </div>
        <div className="bg-white rounded-lg p-2">
          <p className="text-xs text-slate-500">总手续费</p>
          <p className="text-lg font-mono font-semibold text-warning-600">{formatCurrency(result.totalInterest)}</p>
        </div>
        <div className="bg-white rounded-lg p-2">
          <p className="text-xs text-slate-500">总计</p>
          <p className="text-lg font-mono font-semibold text-slate-700">{formatCurrency(result.totalPayment)}</p>
        </div>
      </div>
    </div>
  );
};

interface CouponEditorProps {
  item: PendingItem;
  onUpdate: (code: string, value: number) => void;
}

const CouponEditor: React.FC<CouponEditorProps> = ({ item, onUpdate }) => {
  const [editing, setEditing] = useState(false);
  const [code, setCode] = useState(item.couponCode || '');
  const [value, setValue] = useState(item.couponValue?.toString() || '');

  const handleSave = () => {
    onUpdate(code, value ? parseFloat(value) : 0);
    setEditing(false);
  };

  if (!editing) {
    return (
      <div className="flex items-center gap-2">
        <Tag size={14} className="text-success-600" />
        {item.couponCode || item.couponValue ? (
          <button onClick={() => setEditing(true)} className="text-sm text-success-600 font-medium hover:underline">
            {item.couponCode} {item.couponValue ? `- ${formatCurrency(item.couponValue)}` : ''}
          </button>
        ) : (
          <button onClick={() => setEditing(true)} className="text-sm text-slate-400 hover:text-primary-600">+ 添加优惠券</button>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <input type="text" value={code} onChange={e => setCode(e.target.value)} placeholder="券码"
        className="w-24 px-2 py-1 text-sm border border-slate-300 rounded" />
      <input type="number" value={value} onChange={e => setValue(e.target.value)} placeholder="金额"
        className="w-20 px-2 py-1 text-sm border border-slate-300 rounded" min="0" step="0.01" />
      <button onClick={handleSave} className="text-xs px-2 py-1 bg-primary-600 text-white rounded">保存</button>
      <button onClick={() => setEditing(false)} className="text-xs px-2 py-1 text-slate-500">取消</button>
    </div>
  );
};

interface PendingItemCardProps {
  item: PendingItem;
  installmentRates: { months: number; rate: number }[];
  onConfirm: (id: string) => void;
  onMoveToWishlist: (id: string) => void;
  onCancel: (id: string) => void;
  onUpdateNecessity: (id: string, level: NecessityLevel) => void;
  onUpdateCoupon: (id: string, code: string, value: number) => void;
  onGenerateReasons: (id: string) => void;
}

const PendingItemCard: React.FC<PendingItemCardProps> = ({
  item, installmentRates, onConfirm, onMoveToWishlist, onCancel,
  onUpdateNecessity, onUpdateCoupon, onGenerateReasons
}) => {
  const [, setTick] = useState(0);
  const coolingEnded = isCoolingPeriodEnded(item.coolUntil);
  const remaining = getRemainingCoolingTime(item.coolUntil);
  const necessityInfo = getNecessityInfo(item.necessityLevel || 3);
  const progress = ((item.coolingHours * 60 - remaining.totalMinutes) / (item.coolingHours * 60)) * 100;

  useEffect(() => {
    if (!coolingEnded) {
      const timer = setInterval(() => setTick(t => t + 1), 60000);
      return () => clearInterval(timer);
    }
  }, [coolingEnded]);

  const finalPrice = item.price - (item.couponValue || 0);

  return (
    <div className="card p-5 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5">
      <div className="flex gap-4">
        <div className="w-24 h-24 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0">
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <CategoryIcon category={item.category} size={32} />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-semibold text-slate-800 truncate">{item.name}</h4>
              <div className="flex items-center gap-2 mt-1">
                <CategoryIcon category={item.category} size={16} showBackground />
                <span className="text-sm text-slate-500">{CATEGORIES.find(c => c.key === item.category)?.name}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-mono font-bold text-slate-800">{formatCurrency(finalPrice)}</p>
              {item.couponValue ? (
                <p className="text-xs text-slate-400 line-through">{formatCurrency(item.price)}</p>
              ) : null}
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium text-white"
              style={{ backgroundColor: necessityInfo.color }}>
              {necessityInfo.name}
            </span>
            {item.historicalLow && item.price > item.historicalLow && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-warning-100 text-warning-700">
                历史低价 {formatCurrency(item.historicalLow)}
              </span>
            )}
            {coolingEnded && item.status === 'pending' && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-success-100 text-success-700">
                可确认购买
              </span>
            )}
            {item.status === 'cancelled' && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                已取消
              </span>
            )}
          </div>
          <CouponEditor item={item} onUpdate={(code, value) => onUpdateCoupon(item.id, code, value)} />
        </div>
      </div>
      {item.status === 'pending' && (
        <div className="mt-4">
          <ProgressBar value={progress} max={100} height={6} color={coolingEnded ? 'success' : remaining.totalMinutes < 1440 ? 'warning' : 'primary'}
            label={coolingEnded ? '冷静期已结束' : `剩余 ${remaining.hours}小时${remaining.minutes}分钟`} />
        </div>
      )}
      <div className="mt-4">
        <label className="block text-xs font-medium text-slate-600 mb-2">调整必要程度</label>
        <div className="flex gap-1">
          {NECESSITY_LEVELS.map(level => (
            <button key={level.level} onClick={() => onUpdateNecessity(item.id, level.level)}
              className={`flex-1 py-1.5 rounded text-xs font-medium transition-all ${item.necessityLevel === level.level ? 'text-white shadow-md' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
              style={{ backgroundColor: item.necessityLevel === level.level ? level.color : undefined }}>
              {level.name}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 mt-4">
        <div className="bg-success-50 rounded-xl p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-success-700">购买理由</span>
            <button onClick={() => onGenerateReasons(item.id)} className="p-1 text-success-600 hover:bg-success-100 rounded transition-colors">
              <RefreshCw size={14} />
            </button>
          </div>
          <ul className="space-y-1">
            {item.purchaseReasons.map((reason, i) => (
              <li key={i} className="text-xs text-success-700 flex items-start gap-1">
                <span className="text-success-500 mt-0.5">•</span> {reason}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-danger-50 rounded-xl p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-danger-700">不购买理由</span>
            <button onClick={() => onGenerateReasons(item.id)} className="p-1 text-danger-600 hover:bg-danger-100 rounded transition-colors">
              <RefreshCw size={14} />
            </button>
          </div>
          <ul className="space-y-1">
            {item.notPurchaseReasons.map((reason, i) => (
              <li key={i} className="text-xs text-danger-700 flex items-start gap-1">
                <span className="text-danger-500 mt-0.5">•</span> {reason}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <InstallmentCalc price={finalPrice} installmentRates={installmentRates} />
      {item.status === 'pending' && (
        <div className={`flex gap-2 mt-4 ${coolingEnded ? 'animate-pulse-slow' : ''}`}>
          <button onClick={() => onConfirm(item.id)} disabled={!coolingEnded}
            className={`flex-1 py-2.5 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${coolingEnded ? 'bg-success-600 text-white hover:bg-success-700 shadow-lg shadow-success-200' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>
            <ShoppingCart size={16} /> {coolingEnded ? '✓ 确认购买' : '冷静期内'}
          </button>
          <button onClick={() => onMoveToWishlist(item.id)}
            className="flex-1 py-2.5 border border-primary-300 text-primary-600 rounded-lg hover:bg-primary-50 transition-colors flex items-center justify-center gap-2">
            <Heart size={16} /> 移入愿望
          </button>
          <button onClick={() => onCancel(item.id)}
            className="flex-1 py-2.5 border border-danger-300 text-danger-600 rounded-lg hover:bg-danger-50 transition-colors flex items-center justify-center gap-2">
            <Trash2 size={16} /> 取消
          </button>
        </div>
      )}
      
      {item.status === 'cancelled' && (
        <div className="flex gap-2 mt-4">
          <button onClick={() => {
            if (confirm('确定要恢复这个商品吗？')) {
              onConfirm(item.id);
            }
          }}
            className="flex-1 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center gap-2">
            <RefreshCw size={16} /> 恢复并确认购买
          </button>
        </div>
      )}
    </div>
  );
};

const PendingItems: React.FC = () => {
  const { pendingItems, addPendingItem, confirmItem, cancelItem, moveToWishlist, updateNecessityLevel, updateCoupon, generateReasons } = useItemsStore();
  const { addRecord } = useRecordsStore();
  const { settings } = useSettingsStore();
  const [filter, setFilter] = useState<'cooling' | 'confirmable' | 'cancelled'>('cooling');
  const [showAddModal, setShowAddModal] = useState(false);

  const filteredItems = pendingItems.filter(item => {
    if (filter === 'cooling') return item.status === 'pending' && !isCoolingPeriodEnded(item.coolUntil);
    if (filter === 'confirmable') return item.status === 'pending' && isCoolingPeriodEnded(item.coolUntil);
    return item.status === 'cancelled';
  });

  const handleAddItem = async (data: Omit<PendingItem, 'id' | 'createdAt' | 'coolUntil' | 'status' | 'purchaseReasons' | 'notPurchaseReasons'>) => {
    await addPendingItem(data);
  };

  const handleConfirm = async (id: string) => {
    const result = await confirmItem(id);
    if (result.confirmed && result.item) {
      await addRecord({
        name: result.item.name,
        amount: result.item.price - (result.item.couponValue || 0),
        category: result.item.category,
        date: new Date().toISOString().split('T')[0],
        source: 'pending',
        pendingItemId: result.item.id,
      });
    }
  };

  const filterTabs = [
    { key: 'cooling', label: '冷静中', count: pendingItems.filter(i => i.status === 'pending' && !isCoolingPeriodEnded(i.coolUntil)).length },
    { key: 'confirmable', label: '可确认', count: pendingItems.filter(i => i.status === 'pending' && isCoolingPeriodEnded(i.coolUntil)).length },
    { key: 'cancelled', label: '已取消', count: pendingItems.filter(i => i.status === 'cancelled').length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">商品暂存</h2>
          <p className="text-sm text-slate-500 mt-1">冷静期内理性思考，避免冲动消费</p>
        </div>
        <button onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-sm hover:shadow-md">
          <Plus size={18} /> 添加商品
        </button>
      </div>
      <div className="flex gap-2 p-1 bg-slate-100 rounded-xl w-fit">
        {filterTabs.map(tab => (
          <button key={tab.key} onClick={() => setFilter(tab.key as 'cooling' | 'confirmable' | 'cancelled')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === tab.key ? 'bg-white text-primary-700 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}>
            {tab.label} {tab.count > 0 && <span className="ml-1 px-1.5 py-0.5 bg-primary-100 text-primary-600 rounded-full text-xs">{tab.count}</span>}
          </button>
        ))}
      </div>
      <div className="space-y-4">
        {filteredItems.map((item) => (
          <PendingItemCard key={item.id} item={item} installmentRates={settings.installmentRates}
            onConfirm={handleConfirm} onMoveToWishlist={moveToWishlist} onCancel={cancelItem}
            onUpdateNecessity={updateNecessityLevel} onUpdateCoupon={updateCoupon}
            onGenerateReasons={generateReasons} />
        ))}
        {filteredItems.length === 0 && (
          <div className="card p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
              <ShoppingCart size={32} className="text-slate-400" />
            </div>
            <p className="text-slate-600 font-medium mb-2">暂无{filterTabs.find(t => t.key === filter)?.label}的商品</p>
            <p className="text-sm text-slate-500">点击上方按钮添加想要购买的商品</p>
          </div>
        )}
      </div>
      <AddItemModal show={showAddModal} onClose={() => setShowAddModal(false)}
        onSubmit={handleAddItem} defaultCoolingHours={settings.defaultCoolingHours} />
    </div>
  );
};

export default PendingItems;
