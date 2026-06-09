export type Category = 
  | 'clothing' 
  | 'electronics' 
  | 'food' 
  | 'beauty' 
  | 'home' 
  | 'sports' 
  | 'books' 
  | 'other';

export type Platform = 'taobao' | 'tmall' | 'jd' | 'pdd' | 'douyin' | 'xiaohongshu' | 'other' | 'offline';

export type PaymentMethod = 'alipay' | 'wechat' | 'jdpay' | 'credit' | 'debit' | 'cash' | 'other';

export type NecessityLevel = 1 | 2 | 3 | 4 | 5;

export type PendingItemStatus = 'pending' | 'confirmed' | 'cancelled';

export type WishItemStatus = 'active' | 'purchased' | 'cancelled';

export type RecordSource = 'direct' | 'pending';

export type BudgetStatus = 'safe' | 'warning' | 'danger';

export interface Budget {
  id: string;
  category: Category;
  limit: number;
  spent: number;
  period: 'monthly';
  month: string;
  createdAt: string;
}

export interface PendingItem {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  productUrl?: string;
  category: Category;
  coolingHours: number;
  createdAt: string;
  coolUntil: string;
  historicalLow?: number;
  couponCode?: string;
  couponValue?: number;
  necessityLevel?: NecessityLevel;
  purchaseReasons: string[];
  notPurchaseReasons: string[];
  status: PendingItemStatus;
}

export interface ExpenseRecord {
  id: string;
  name: string;
  amount: number;
  category: Category;
  date: string;
  source: RecordSource;
  platform?: Platform;
  paymentMethod?: PaymentMethod;
  installmentMonths?: number;
  pendingItemId?: string;
  notes?: string;
  createdAt: string;
}

export interface WishItem {
  id: string;
  name: string;
  targetPrice: number;
  category: Category;
  necessityLevel: NecessityLevel;
  reasons: string[];
  remindDate?: string;
  status: WishItemStatus;
  createdAt: string;
}

export interface InstallmentRate {
  months: number;
  rate: number;
}

export interface Settings {
  defaultCoolingHours: number;
  overspendThreshold: number;
  installmentRates: InstallmentRate[];
  autoDetectProducts: boolean;
  reminderNotifications: boolean;
}

export interface InstallmentResult {
  monthlyPayment: number;
  totalInterest: number;
  totalPayment: number;
}

export interface BudgetCheckResult {
  status: BudgetStatus;
  remaining: number;
  percentage: number;
  categoryBudget?: Budget;
}

export interface MonthlySummary {
  totalSpent: number;
  totalBudget: number;
  categoryBreakdown: Record<Category, number>;
  dailySpending: Record<string, number>;
  overspentCategories: Category[];
}

export interface CategoryInfo {
  key: Category;
  name: string;
  icon: string;
  color: string;
}
