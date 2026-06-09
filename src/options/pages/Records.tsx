import React, { useState, useMemo } from 'react';
import { Plus, X, Undo2, ChevronDown, ChevronUp, Receipt, Pencil, Download } from 'lucide-react';
import { CategoryIcon } from '../../shared/components/CategoryIcon';
import { useRecordsStore } from '../../shared/store/recordsStore';
import { formatCurrency } from '../../shared/utils/calculator';
import { CATEGORIES } from '../../shared/constants/categories';
import type { ExpenseRecord, Category } from '../../shared/types';

interface AddRecordModalProps {
  show: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<ExpenseRecord, 'id' | 'createdAt'>) => void;
  editingRecord?: ExpenseRecord | null;
  onUpdate?: (id: string, data: Partial<Omit<ExpenseRecord, 'id' | 'createdAt'>>) => void;
}

const AddRecordModal: React.FC<AddRecordModalProps> = ({ show, onClose, onSubmit, editingRecord, onUpdate }) => {
  const isEditing = !!editingRecord;
  
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    category: 'other' as Category,
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  React.useEffect(() => {
    if (editingRecord && show) {
      setFormData({
        name: editingRecord.name,
        amount: editingRecord.amount.toString(),
        category: editingRecord.category,
        date: editingRecord.date,
        notes: editingRecord.notes || '',
      });
    } else if (show) {
      setFormData({ name: '', amount: '', category: 'other', date: new Date().toISOString().split('T')[0], notes: '' });
    }
  }, [editingRecord, show]);

  if (!show) return null;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = '请输入商品名称';
    if (!formData.amount || parseFloat(formData.amount) <= 0) newErrors.amount = '请输入有效金额';
    if (!formData.date) newErrors.date = '请选择日期';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    const data = {
      ...formData,
      amount: parseFloat(formData.amount),
      source: 'direct' as const,
    };
    
    if (isEditing && onUpdate && editingRecord) {
      onUpdate(editingRecord.id, data);
    } else {
      onSubmit(data);
    }
    
    onClose();
    setFormData({ name: '', amount: '', category: 'other', date: new Date().toISOString().split('T')[0], notes: '' });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-bounce-in">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800">{isEditing ? '编辑记录' : '快速记账'}</h3>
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
            <label className="block text-sm font-medium text-slate-700 mb-2">消费金额 (元)</label>
            <input type="number" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })}
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 ${errors.amount ? 'border-danger-500' : 'border-slate-300'}`}
              placeholder="0.00" min="0" step="0.01" />
            {errors.amount && <p className="mt-1 text-sm text-danger-500">{errors.amount}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">消费分类</label>
              <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value as Category })}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500">
                {CATEGORIES.map(cat => <option key={cat.key} value={cat.key}>{cat.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">消费日期</label>
              <input type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 ${errors.date ? 'border-danger-500' : 'border-slate-300'}`} />
              {errors.date && <p className="mt-1 text-sm text-danger-500">{errors.date}</p>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">备注</label>
            <textarea value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 resize-none"
              placeholder="可选" rows={3} />
          </div>
          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium">取消</button>
            <button type="submit" className="flex-1 px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium">{isEditing ? '保存修改' : '保存记录'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ConfirmModalProps {
  show: boolean;
  record: ExpenseRecord | null;
  onClose: () => void;
  onConfirm: () => void;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({ show, record, onClose, onConfirm }) => {
  if (!show || !record) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm animate-bounce-in">
        <div className="p-6 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-warning-100 flex items-center justify-center">
            <Undo2 size={32} className="text-warning-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-800 mb-2">确认撤销</h3>
          <p className="text-slate-600 mb-2">确定要撤销这笔消费记录吗？</p>
          <p className="text-sm text-slate-500 mb-6">
            <span className="font-medium">{record.name}</span> - {formatCurrency(record.amount)}
          </p>
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium">取消</button>
            <button onClick={onConfirm} className="flex-1 px-4 py-2.5 bg-danger-600 text-white rounded-lg hover:bg-danger-700 transition-colors font-medium">确认撤销</button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface RecordItemProps {
  record: ExpenseRecord;
  onUndo: (record: ExpenseRecord) => void;
  onEdit: (record: ExpenseRecord) => void;
}

const RecordItem: React.FC<RecordItemProps> = ({ record, onUndo, onEdit }) => {
  const [expanded, setExpanded] = useState(false);
  const categoryInfo = CATEGORIES.find(c => c.key === record.category)!;

  return (
    <div className="relative pl-8 pb-6 last:pb-0">
      <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-slate-200" />
      <div className="absolute left-[-8px] top-1 w-4 h-4 rounded-full border-4 border-white shadow-md"
        style={{ backgroundColor: categoryInfo.color }} />
      <div className="card p-4 hover:shadow-md transition-all duration-200">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <CategoryIcon category={record.category} size={20} showBackground />
            <div>
              <h4 className="font-medium text-slate-800">{record.name}</h4>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-slate-500">{categoryInfo.name}</span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-slate-500">{record.date}</span>
                <span className="text-xs text-slate-400">•</span>
                <span className={`text-xs ${record.source === 'pending' ? 'text-primary-600' : 'text-slate-500'}`}>
                  {record.source === 'pending' ? '冷静期确认' : '直接记账'}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-mono font-semibold text-slate-800">{formatCurrency(record.amount)}</p>
            <div className="flex items-center gap-1 mt-1 justify-end">
              <button onClick={() => setExpanded(!expanded)} className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors">
                {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              <button onClick={() => onEdit(record)} className="p-1 text-slate-400 hover:text-primary-600 rounded transition-colors" title="编辑">
                <Pencil size={14} />
              </button>
              <button onClick={() => onUndo(record)} className="p-1 text-slate-400 hover:text-danger-600 rounded transition-colors" title="撤销">
                <Undo2 size={14} />
              </button>
            </div>
          </div>
        </div>
        {expanded && (
          <div className="mt-3 pt-3 border-t border-slate-100">
            {record.notes && <p className="text-sm text-slate-600">{record.notes}</p>}
          </div>
        )}
      </div>
    </div>
  );
};

const Records: React.FC = () => {
  const { records, addRecord, deleteRecord, updateRecord, exportToCSV } = useRecordsStore();
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all');
  const [timeFilter, setTimeFilter] = useState<'thisMonth' | 'lastMonth' | 'all'>('thisMonth');
  const [showAddModal, setShowAddModal] = useState(false);
  const [undoRecord, setUndoRecord] = useState<ExpenseRecord | null>(null);
  const [editingRecord, setEditingRecord] = useState<ExpenseRecord | null>(null);

  const filteredRecords = useMemo(() => {
    const now = new Date();
    return records.filter(record => {
      if (categoryFilter !== 'all' && record.category !== categoryFilter) return false;
      const recordDate = new Date(record.date);
      if (timeFilter === 'thisMonth') {
        return recordDate.getMonth() === now.getMonth() && recordDate.getFullYear() === now.getFullYear();
      }
      if (timeFilter === 'lastMonth') {
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return recordDate.getMonth() === lastMonth.getMonth() && recordDate.getFullYear() === lastMonth.getFullYear();
      }
      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [records, categoryFilter, timeFilter]);

  const groupedRecords = useMemo(() => {
    const groups: Record<string, ExpenseRecord[]> = {};
    filteredRecords.forEach(record => {
      if (!groups[record.date]) groups[record.date] = [];
      groups[record.date].push(record);
    });
    return groups;
  }, [filteredRecords]);

  const totalAmount = useMemo(() => {
    return filteredRecords.reduce((sum, r) => sum + r.amount, 0);
  }, [filteredRecords]);

  const handleAddRecord = async (data: Omit<ExpenseRecord, 'id' | 'createdAt'>) => {
    await addRecord(data);
  };

  const handleUndo = async () => {
    if (undoRecord) {
      await deleteRecord(undoRecord.id);
      setUndoRecord(null);
    }
  };

  const handleEdit = (record: ExpenseRecord) => {
    setEditingRecord(record);
    setShowAddModal(true);
  };

  const handleUpdate = async (id: string, data: Partial<Omit<ExpenseRecord, 'id' | 'createdAt'>>) => {
    await updateRecord(id, data);
    setEditingRecord(null);
  };

  const formatDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (dateStr === today.toISOString().split('T')[0]) return '今天';
    if (dateStr === yesterday.toISOString().split('T')[0]) return '昨天';
    return date.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">消费记录</h2>
          <p className="text-sm text-slate-500 mt-1">共 {filteredRecords.length} 笔记录，合计 {formatCurrency(totalAmount)}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => exportToCSV(filteredRecords)}
            className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
            <Download size={18} /> 导出
          </button>
          <button onClick={() => { setEditingRecord(null); setShowAddModal(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-sm hover:shadow-md">
            <Plus size={18} /> 快速记账
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">分类筛选</label>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value as Category | 'all')}
            className="px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500">
            <option value="all">全部分类</option>
            {CATEGORIES.map(cat => <option key={cat.key} value={cat.key}>{cat.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">时间范围</label>
          <div className="flex gap-1 p-1 bg-slate-100 rounded-lg">
            {[{ key: 'thisMonth', label: '本月' }, { key: 'lastMonth', label: '上月' }, { key: 'all', label: '全部' }].map(tab => (
              <button key={tab.key} onClick={() => setTimeFilter(tab.key as 'thisMonth' | 'lastMonth' | 'all')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${timeFilter === tab.key ? 'bg-white text-primary-700 shadow' : 'text-slate-500 hover:text-slate-700'}`}>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="space-y-6">
        {Object.entries(groupedRecords).map(([date, dateRecords]) => (
          <div key={date}>
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-semibold text-slate-700">{formatDateLabel(date)}</h3>
              <span className="text-xs text-slate-400">
                {dateRecords.length} 笔 · {formatCurrency(dateRecords.reduce((s, r) => s + r.amount, 0))}
              </span>
            </div>
            <div className="space-y-0">
              {dateRecords.map(record => (
                <RecordItem key={record.id} record={record} onUndo={setUndoRecord} onEdit={handleEdit} />
              ))}
            </div>
          </div>
        ))}
        {filteredRecords.length === 0 && (
          <div className="card p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
              <Receipt size={32} className="text-slate-400" />
            </div>
            <p className="text-slate-600 font-medium mb-2">暂无消费记录</p>
            <p className="text-sm text-slate-500">点击上方按钮快速记录一笔消费</p>
          </div>
        )}
      </div>
      <AddRecordModal 
        show={showAddModal} 
        onClose={() => { setShowAddModal(false); setEditingRecord(null); }} 
        onSubmit={handleAddRecord}
        editingRecord={editingRecord}
        onUpdate={handleUpdate}
      />
      <ConfirmModal show={!!undoRecord} record={undoRecord} onClose={() => setUndoRecord(null)} onConfirm={handleUndo} />
    </div>
  );
};

export default Records;
