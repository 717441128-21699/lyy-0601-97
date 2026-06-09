import type { Category, CategoryInfo, NecessityLevel, Platform, PaymentMethod } from '../types';

export const PLATFORMS: { key: Platform; name: string; icon: string; color: string }[] = [
  { key: 'taobao', name: '淘宝', icon: 'ShoppingBag', color: '#FF5000' },
  { key: 'tmall', name: '天猫', icon: 'Crown', color: '#FF0036' },
  { key: 'jd', name: '京东', icon: 'Truck', color: '#E1251B' },
  { key: 'pdd', name: '拼多多', icon: 'Package', color: '#E02E24' },
  { key: 'douyin', name: '抖音', icon: 'Music', color: '#000000' },
  { key: 'xiaohongshu', name: '小红书', icon: 'BookOpen', color: '#FE2C55' },
  { key: 'other', name: '其他线上', icon: 'Globe', color: '#999999' },
  { key: 'offline', name: '线下门店', icon: 'Store', color: '#666666' },
];

export const PAYMENT_METHODS: { key: PaymentMethod; name: string; icon: string; color: string }[] = [
  { key: 'alipay', name: '支付宝', icon: 'Wallet', color: '#1677FF' },
  { key: 'wechat', name: '微信支付', icon: 'MessageCircle', color: '#07C160' },
  { key: 'jdpay', name: '京东支付', icon: 'CreditCard', color: '#E1251B' },
  { key: 'credit', name: '信用卡', icon: 'CreditCard', color: '#F5222D' },
  { key: 'debit', name: '储蓄卡', icon: 'Banknote', color: '#52C41A' },
  { key: 'cash', name: '现金', icon: 'Banknote', color: '#FAAD14' },
  { key: 'other', name: '其他', icon: 'MoreHorizontal', color: '#8C8C8C' },
];

export const CATEGORIES: CategoryInfo[] = [
  { key: 'clothing', name: '服饰鞋包', icon: 'Shirt', color: '#E91E63' },
  { key: 'electronics', name: '数码电子', icon: 'Smartphone', color: '#2196F3' },
  { key: 'food', name: '食品餐饮', icon: 'UtensilsCrossed', color: '#4CAF50' },
  { key: 'beauty', name: '美妆个护', icon: 'Sparkles', color: '#9C27B0' },
  { key: 'home', name: '家居生活', icon: 'Home', color: '#FF9800' },
  { key: 'sports', name: '运动户外', icon: 'Dumbbell', color: '#00BCD4' },
  { key: 'books', name: '图书文娱', icon: 'BookOpen', color: '#795548' },
  { key: 'other', name: '其他消费', icon: 'ShoppingBag', color: '#607D8B' },
];

export const NECESSITY_LEVELS: { level: NecessityLevel; name: string; color: string; description: string }[] = [
  { level: 1, name: '非常必要', color: '#E74C3C', description: '生活必需品，马上就要用' },
  { level: 2, name: '比较必要', color: '#F39C12', description: '确实需要，近期会用到' },
  { level: 3, name: '一般需要', color: '#F1C40F', description: '可买可不买，有了更好' },
  { level: 4, name: '不太必要', color: '#27AE60', description: '不太需要，只是喜欢' },
  { level: 5, name: '完全不需要', color: '#3498DB', description: '冲动消费，买了会后悔' },
];

export const DEFAULT_PURCHASE_REASONS = [
  '价格很划算',
  '最近有优惠活动',
  '身边朋友都在用',
  '早就想入手了',
  '可以提升生活品质',
  '是最新款/限量版',
];

export const DEFAULT_NOT_PURCHASE_REASONS = [
  '已有类似功能的产品',
  '最近消费已经很多了',
  '冷静期后可能就不想要了',
  '可以等双十一/618更便宜',
  '占用空间/不好收纳',
  '买回来可能用不了几次',
];

export const INSTALLMENT_OPTIONS = [3, 6, 12, 24];

export const COOLING_PERIOD_OPTIONS = [
  { hours: 1, label: '1小时' },
  { hours: 6, label: '6小时' },
  { hours: 24, label: '1天' },
  { hours: 48, label: '2天' },
  { hours: 72, label: '3天' },
  { hours: 168, label: '7天' },
];

export const getCategoryInfo = (category: Category): CategoryInfo => {
  return CATEGORIES.find(c => c.key === category) || CATEGORIES[CATEGORIES.length - 1];
};

export const getNecessityInfo = (level: NecessityLevel) => {
  return NECESSITY_LEVELS.find(n => n.level === level) || NECESSITY_LEVELS[2];
};

export const getPlatformInfo = (platform?: Platform) => {
  if (!platform) return { name: '未记录', color: '#999999' };
  return PLATFORMS.find(p => p.key === platform) || PLATFORMS[PLATFORMS.length - 1];
};

export const getPaymentMethodInfo = (method?: PaymentMethod) => {
  if (!method) return { name: '未记录', color: '#999999' };
  return PAYMENT_METHODS.find(p => p.key === method) || PAYMENT_METHODS[PAYMENT_METHODS.length - 1];
};
