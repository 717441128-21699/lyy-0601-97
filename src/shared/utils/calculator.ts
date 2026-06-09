import type { Category, Budget, InstallmentResult, BudgetCheckResult, Settings } from '../types';

export function calculateInstallment(
  price: number,
  months: number,
  annualRate: number
): InstallmentResult {
  if (months <= 0 || price <= 0) {
    return { monthlyPayment: 0, totalInterest: 0, totalPayment: 0 };
  }

  const monthlyRate = annualRate / 100 / 12;
  
  if (monthlyRate === 0) {
    const monthlyPayment = price / months;
    return {
      monthlyPayment: Math.round(monthlyPayment * 100) / 100,
      totalInterest: 0,
      totalPayment: price,
    };
  }

  const monthlyPayment = price * monthlyRate * Math.pow(1 + monthlyRate, months) / 
                         (Math.pow(1 + monthlyRate, months) - 1);
  const totalPayment = monthlyPayment * months;
  const totalInterest = totalPayment - price;

  return {
    monthlyPayment: Math.round(monthlyPayment * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
    totalPayment: Math.round(totalPayment * 100) / 100,
  };
}

export function checkBudgetStatus(
  category: Category,
  amount: number,
  budgets: Budget[],
  settings: Settings
): BudgetCheckResult {
  const categoryBudget = budgets.find(b => b.category === category);
  
  if (!categoryBudget) {
    return {
      status: 'safe',
      remaining: Infinity,
      percentage: 0,
    };
  }

  const totalSpent = categoryBudget.spent + amount;
  const percentage = (totalSpent / categoryBudget.limit) * 100;
  const remaining = categoryBudget.limit - totalSpent;

  let status: BudgetCheckResult['status'] = 'safe';
  if (percentage >= 100) {
    status = 'danger';
  } else if (percentage >= settings.overspendThreshold) {
    status = 'warning';
  }

  return {
    status,
    remaining: Math.round(remaining * 100) / 100,
    percentage: Math.round(percentage * 10) / 10,
    categoryBudget,
  };
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function getRemainingCoolingTime(coolUntil: string): { hours: number; minutes: number; totalMinutes: number } {
  const now = new Date();
  const coolDate = new Date(coolUntil);
  const diffMs = coolDate.getTime() - now.getTime();
  
  if (diffMs <= 0) {
    return { hours: 0, minutes: 0, totalMinutes: 0 };
  }

  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return { hours, minutes, totalMinutes };
}

export function isCoolingPeriodEnded(coolUntil: string): boolean {
  return new Date(coolUntil) <= new Date();
}

export function calculateTotalBudget(budgets: Budget[]): number {
  return budgets.reduce((sum, b) => sum + b.limit, 0);
}

export function calculateTotalSpent(budgets: Budget[]): number {
  return budgets.reduce((sum, b) => sum + b.spent, 0);
}

export function generatePurchaseReasons(): string[] {
  const reasons = [
    '价格很划算，比平时便宜了不少',
    '最近有满减/优惠券活动',
    '身边很多人推荐，口碑不错',
    '关注很久了，终于降价了',
    '可以提升生活品质/效率',
    '是今年的新款/限量款',
    '刚好需要，现在不买以后可能涨价',
    '分期免息，相当于白用',
  ];
  return reasons.sort(() => Math.random() - 0.5).slice(0, 3);
}

export function generateNotPurchaseReasons(): string[] {
  const reasons = [
    '已经有类似功能的产品了',
    '这个月预算已经超了',
    '买回来可能用不了几次就闲置',
    '可以等双十一/618，价格会更低',
    '家里没地方放/不好收纳',
    '最近没有太多闲钱',
    '冷静期过了可能就不想要了',
    '其实不是刚需，只是一时冲动',
    '评论里有差评，再考虑考虑',
  ];
  return reasons.sort(() => Math.random() - 0.5).slice(0, 3);
}
