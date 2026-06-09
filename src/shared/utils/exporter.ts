import type { ExpenseRecord, Category } from '../types';
import { getCategoryInfo, getPlatformInfo, getPaymentMethodInfo } from '../constants/categories';
import { formatCurrency } from './calculator';

export interface FilterSummary {
  category: string;
  dateRange: string;
  platform: string;
  paymentMethod: string;
  installment: string;
  source: string;
}

export function exportRecordsToCSV(records: ExpenseRecord[], filterSummary?: FilterSummary): string {
  const lines: string[] = [];
  
  lines.push('网购记账 - 消费记录导出');
  lines.push(`导出时间: ${formatDate(new Date().toISOString())} ${new Date().toLocaleTimeString('zh-CN')}`);
  lines.push('');
  
  if (filterSummary) {
    lines.push('===== 筛选条件 =====');
    lines.push(`消费分类: ${filterSummary.category}`);
    lines.push(`时间范围: ${filterSummary.dateRange}`);
    lines.push(`购物平台: ${filterSummary.platform}`);
    lines.push(`支付方式: ${filterSummary.paymentMethod}`);
    lines.push(`是否分期: ${filterSummary.installment}`);
    lines.push(`订单来源: ${filterSummary.source}`);
    lines.push('');
  }
  
  lines.push('===== 统计汇总 =====');
  lines.push(`记录笔数: ${records.length} 笔`);
  const totalAmount = records.reduce((sum, r) => sum + r.amount, 0);
  lines.push(`消费合计: ${formatCurrency(totalAmount)}`);
  lines.push('');
  
  lines.push('===== 消费明细 =====');
  const headers = ['日期', '商品名称', '分类', '金额', '平台', '支付方式', '分期期数', '来源', '备注'];
  lines.push(headers.join(','));
  
  const rows = records.map(record => {
    const categoryInfo = getCategoryInfo(record.category);
    const platformInfo = getPlatformInfo(record.platform);
    const paymentInfo = getPaymentMethodInfo(record.paymentMethod);
    return [
      formatDate(record.date),
      escapeCSV(record.name),
      escapeCSV(categoryInfo.name),
      record.amount.toFixed(2),
      escapeCSV(platformInfo.name),
      escapeCSV(paymentInfo.name),
      record.installmentMonths ? `${record.installmentMonths}期` : '',
      escapeCSV(record.source === 'direct' ? '直接记账' : '冷静期确认'),
      escapeCSV(record.notes || ''),
    ].join(',');
  });
  
  lines.push(...rows);
  
  lines.push('');
  const footer = ['合计', '', '', totalAmount.toFixed(2), '', '', '', '', ''].join(',');
  lines.push(footer);

  return lines.join('\n');
}

export function downloadCSV(csvContent: string, filename: string): void {
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateMonthlyReport(records: ExpenseRecord[], year: number, month: number): string {
  const monthRecords = records.filter(r => {
    const date = new Date(r.date);
    return date.getFullYear() === year && date.getMonth() === month;
  });

  const categoryTotals: Record<Category, number> = {} as Record<Category, number>;
  monthRecords.forEach(r => {
    categoryTotals[r.category] = (categoryTotals[r.category] || 0) + r.amount;
  });

  let report = `月度消费报表 - ${year}年${month + 1}月\n`;
  report += '='.repeat(40) + '\n\n';
  
  report += '一、消费总览\n';
  report += `总消费笔数: ${monthRecords.length} 笔\n`;
  report += `总消费金额: ${formatCurrency(monthRecords.reduce((s, r) => s + r.amount, 0))}\n\n`;
  
  report += '二、分类消费明细\n';
  Object.entries(categoryTotals)
    .sort(([, a], [, b]) => b - a)
    .forEach(([category, amount]) => {
      const info = getCategoryInfo(category as Category);
      report += `${info.name}: ${formatCurrency(amount)}\n`;
    });

  report += '\n三、消费明细\n';
  monthRecords
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .forEach(r => {
      const info = getCategoryInfo(r.category);
      report += `${formatDate(r.date)} | ${info.name} | ${r.name} | ${formatCurrency(r.amount)}\n`;
    });

  return report;
}

function escapeCSV(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
