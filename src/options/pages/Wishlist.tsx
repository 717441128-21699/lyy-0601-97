import React, { useState, useMemo } from 'react';
import { Plus, X, ShoppingCart, Pencil, Trash2, Bell, Heart } from 'lucide-react';
import { CategoryIcon } from '../../shared/components/CategoryIcon';
import { useItemsStore } from '../../shared/store/itemsStore';
import { formatCurrency } from '../../shared/utils/calculator';
import { CATEGORIES, NECESSITY_LEVELS, getNecessityInfo } from '../../shared/constants/categories';
import type { WishItem, Category, NecessityLevel } from '../../shared/types';

interface AddWishModalProps {
  show: boolean;
  editingItem: WishItem | null;
  onClose: () => void;
  onSubmit: (data: Omit<WishItem, 'id' | 'status' | 'createdAt'>) => void;
}

const AddWishModal: React.FC<AddWishModalProps> = ({ show, editingItem, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    targetPrice: '',
    category: 'other' as Category,
    necessityLevel: 3 as NecessityLevel,
    reasons: ['', '', ''],
    remindDate: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  React.useEffect(() => {
    if (editingItem) {
      setFormData({
        name: editingItem.name,
        targetPrice: editingItem.targetPrice.toString(),
        category: editingItem.category,
        necessityLevel: editingItem.necessityLevel,
        reasons: editingItem.reasons.length > 0 ? editingItem.reasons : ['', '', ''],
        remindDate: editingItem.remindDate || '',
      });
    } else {
      setFormData({ name: '', targetPrice: '', category: 'other', necessityLevel: 3, reasons: ['', '', ''], remindDate: '' });
    }
    setErrors({});
  }, [editingItem, show]);

  if (!show) return null;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = '请输入商品名称';
    if (!formData.targetPrice || parseFloat(formData.targetPrice) <= 0) newErrors.targetPrice = '请输入有效价格';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...formData,
      targetPrice: parseFloat(formData.targetPrice),
      reasons: formData.reasons.filter(r => r.trim()),
      remindDate: formData.remindDate || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-bounce-in">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 sticky top-0 bg-white">
          <h3 className="text-lg font-semibold text-slate-800">{editingItem ? '编辑愿望' : '添加愿望'}</h3>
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
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">目标价格 (元)</label>
              <input type="number" value={formData.targetPrice} onChange={e => setFormData({ ...formData, targetPrice: e.target.value })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 ${errors.targetPrice ? 'border-danger-500' : 'border-slate-300'}`}
                placeholder="0.00" min="0" step="0.01" />
              {errors.targetPrice && <p className="mt-1 text-sm text-danger-500">{errors.targetPrice}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">商品分类</label>
              <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value as Category })}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500">
                {CATEGORIES.map(cat => <option key={cat.key} value={cat.key}>{cat.name}</option>)}
              </select>
            </div>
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
            <p className="text-xs text-slate-500 mt-1">{getNecessityInfo(formData.necessityLevel).description}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">购买理由</label>
            <div className="space-y-2">
              {formData.reasons.map((reason, i) => (
                <input key={i} type="text" value={reason}
                  onChange={e => {
                    const newReasons = [...formData.reasons];
                    newReasons[i] = e.target.value;
                    setFormData({ ...formData, reasons: newReasons });
                  }}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 text-sm"
                  placeholder={`理由 ${i + 1}`} />
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">提醒日期</label>
            <input type="date" value={formData.remindDate} onChange={e => setFormData({ ...formData, remindDate: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500" />
          </div>
          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium">取消</button>
            <button type="submit" className="flex-1 px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium">
              {editingItem ? '保存修改' : '添加愿望'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface WishItemCardProps {
  item: WishItem;
  onMarkPurchased: (id: string) => void;
  onEdit: (item: WishItem) => void;
  onDelete: (id: string) => void;
}

const WishItemCard: React.FC<WishItemCardProps> = ({ item, onMarkPurchased, onEdit, onDelete }) => {
  const necessityInfo = getNecessityInfo(item.necessityLevel);
  const categoryInfo = CATEGORIES.find(c => c.key === item.category)!;
  const isRemindSoon = item.remindDate && new Date(item.remindDate) <= new Date();

  return (
    <div className="card p-5 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <CategoryIcon category={item.category} size={24} showBackground />
          <div>
            <h4 className="font-semibold text-slate-800">{item.name}</h4>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-slate-500">{categoryInfo.name}</span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500">目标 {formatCurrency(item.targetPrice)}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => onEdit(item)} className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
            <Pencil size={16} />
          </button>
          <button onClick={() => onDelete(item.id)} className="p-2 text-slate-400 hover:text-danger-600 hover:bg-danger-50 rounded-lg transition-colors">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-wrap mb-3">
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium text-white"
          style={{ backgroundColor: necessityInfo.color }}>
          {necessityInfo.name}
        </span>
        {item.remindDate && (
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${isRemindSoon ? 'bg-danger-100 text-danger-700' : 'bg-primary-100 text-primary-700'}`}>
            <Bell size={12} /> {item.remindDate}
          </span>
        )}
        {item.status === 'purchased' && (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-success-100 text-success-700">
            已购买
          </span>
        )}
        {item.status === 'cancelled' && (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
            已取消
          </span>
        )}
      </div>
      {item.reasons.length > 0 && (
        <div className="bg-slate-50 rounded-xl p-3 mb-3">
          <p className="text-xs font-medium text-slate-600 mb-2">购买理由</p>
          <ul className="space-y-1">
            {item.reasons.map((reason, i) => (
              <li key={i} className="text-xs text-slate-600 flex items-start gap-1">
                <span className="text-primary-500 mt-0.5">•</span> {reason}
              </li>
            ))}
          </ul>
        </div>
      )}
      {item.status === 'active' && (
        <button onClick={() => onMarkPurchased(item.id)}
          className="w-full py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium flex items-center justify-center gap-2">
          <ShoppingCart size={16} /> 标记已购买
        </button>
      )}
    </div>
  );
};

const Wishlist: React.FC = () => {
  const { wishItems, addWishItem, updateWishItem, markWishPurchased, deleteWishItem } = useItemsStore();
  const [filter, setFilter] = useState<'active' | 'purchased' | 'cancelled'>('active');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<WishItem | null>(null);

  const filteredItems = useMemo(() => {
    return wishItems
      .filter(item => item.status === filter)
      .sort((a, b) => a.necessityLevel - b.necessityLevel);
  }, [wishItems, filter]);

  const handleAddOrUpdate = async (data: Omit<WishItem, 'id' | 'status' | 'createdAt'>) => {
    if (editingItem) {
      await updateWishItem(editingItem.id, data);
    } else {
      await addWishItem(data);
    }
    setEditingItem(null);
  };

  const handleEdit = (item: WishItem) => {
    setEditingItem(item);
    setShowAddModal(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('确定要删除这个愿望吗？')) {
      await deleteWishItem(id);
    }
  };

  const filterTabs = [
    { key: 'active', label: '进行中', count: wishItems.filter(i => i.status === 'active').length },
    { key: 'purchased', label: '已购买', count: wishItems.filter(i => i.status === 'purchased').length },
    { key: 'cancelled', label: '已取消', count: wishItems.filter(i => i.status === 'cancelled').length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">愿望清单</h2>
          <p className="text-sm text-slate-500 mt-1">按必要程度排序，优先实现最需要的愿望</p>
        </div>
        <button onClick={() => { setEditingItem(null); setShowAddModal(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-sm hover:shadow-md">
          <Plus size={18} /> 添加愿望
        </button>
      </div>
      <div className="flex gap-2 p-1 bg-slate-100 rounded-xl w-fit">
        {filterTabs.map(tab => (
          <button key={tab.key} onClick={() => setFilter(tab.key as 'active' | 'purchased' | 'cancelled')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === tab.key ? 'bg-white text-primary-700 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}>
            {tab.label} {tab.count > 0 && <span className="ml-1 px-1.5 py-0.5 bg-primary-100 text-primary-600 rounded-full text-xs">{tab.count}</span>}
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {filteredItems.map(item => (
          <WishItemCard key={item.id} item={item} onMarkPurchased={markWishPurchased}
            onEdit={handleEdit} onDelete={handleDelete} />
        ))}
        {filteredItems.length === 0 && (
          <div className="md:col-span-2 card p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
              <Heart size={32} className="text-slate-400" />
            </div>
            <p className="text-slate-600 font-medium mb-2">暂无{filterTabs.find(t => t.key === filter)?.label}的愿望</p>
            <p className="text-sm text-slate-500">点击上方按钮添加你的第一个愿望</p>
          </div>
        )}
      </div>
      <AddWishModal show={showAddModal} editingItem={editingItem}
        onClose={() => { setShowAddModal(false); setEditingItem(null); }}
        onSubmit={handleAddOrUpdate} />
    </div>
  );
};

export default Wishlist;
