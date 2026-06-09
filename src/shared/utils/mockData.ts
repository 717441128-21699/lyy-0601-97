import type { Budget, PendingItem, ExpenseRecord, WishItem } from '../types';

function getMonthKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function generateMockData(): {
  budgets: Budget[];
  pendingItems: PendingItem[];
  records: ExpenseRecord[];
  wishItems: WishItem[];
} {
  const now = new Date();
  const currentMonth = getMonthKey(now);
  
  const budgets: Budget[] = [
    { id: 'b1', category: 'clothing', limit: 1500, spent: 980, period: 'monthly', month: currentMonth, createdAt: now.toISOString() },
    { id: 'b2', category: 'electronics', limit: 3000, spent: 2450, period: 'monthly', month: currentMonth, createdAt: now.toISOString() },
    { id: 'b3', category: 'food', limit: 2000, spent: 1560, period: 'monthly', month: currentMonth, createdAt: now.toISOString() },
    { id: 'b4', category: 'beauty', limit: 800, spent: 420, period: 'monthly', month: currentMonth, createdAt: now.toISOString() },
    { id: 'b5', category: 'home', limit: 1000, spent: 650, period: 'monthly', month: currentMonth, createdAt: now.toISOString() },
    { id: 'b6', category: 'other', limit: 500, spent: 180, period: 'monthly', month: currentMonth, createdAt: now.toISOString() },
  ];

  const pendingItems: PendingItem[] = [
    {
      id: 'p1',
      name: 'Apple AirPods Pro 2 主动降噪耳机',
      price: 1499,
      imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=white%20wireless%20earbuds%20on%20minimal%20background&image_size=square',
      productUrl: 'https://item.jd.com/100038004365.html',
      category: 'electronics',
      coolingHours: 24,
      createdAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
      coolUntil: new Date(now.getTime() + 12 * 60 * 60 * 1000).toISOString(),
      historicalLow: 1299,
      couponCode: 'JD618',
      couponValue: 100,
      necessityLevel: 3,
      purchaseReasons: ['价格很划算，比平时便宜了不少', '关注很久了，终于降价了', '可以提升生活品质/效率'],
      notPurchaseReasons: ['已经有类似功能的产品了', '这个月预算已经超了', '买回来可能用不了几次就闲置'],
      status: 'pending',
    },
    {
      id: 'p2',
      name: 'Nike Air Max 运动跑鞋 透气缓震',
      price: 899,
      imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=white%20sport%20running%20shoes%20on%20gray%20background&image_size=square',
      productUrl: 'https://detail.tmall.com/item.htm?id=123456',
      category: 'sports',
      coolingHours: 48,
      createdAt: new Date(now.getTime() - 6 * 60 * 60 * 1000).toISOString(),
      coolUntil: new Date(now.getTime() + 42 * 60 * 60 * 1000).toISOString(),
      historicalLow: 799,
      necessityLevel: 2,
      purchaseReasons: ['最近有满减/优惠券活动', '身边很多人推荐，口碑不错', '是今年的新款/限量款'],
      notPurchaseReasons: ['可以等双十一/618，价格会更低', '家里没地方放/不好收纳', '最近没有太多闲钱'],
      status: 'pending',
    },
    {
      id: 'p3',
      name: 'SK-II 神仙水精华露 230ml',
      price: 1590,
      imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20skincare%20bottle%20on%20elegant%20background&image_size=square',
      productUrl: 'https://detail.tmall.com/item.htm?id=789012',
      category: 'beauty',
      coolingHours: 72,
      createdAt: new Date(now.getTime() - 80 * 60 * 60 * 1000).toISOString(),
      coolUntil: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
      couponValue: 150,
      necessityLevel: 3,
      purchaseReasons: ['价格很划算，比平时便宜了不少', '关注很久了，终于降价了'],
      notPurchaseReasons: ['这个月预算已经超了', '其实不是刚需，只是一时冲动'],
      status: 'pending',
    },
    {
      id: 'p4',
      name: '小米电视 65英寸 4K超清智能电视',
      price: 3299,
      imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20flat%20screen%20tv%20on%20wall&image_size=square',
      productUrl: 'https://item.jd.com/10012345.html',
      category: 'electronics',
      coolingHours: 168,
      createdAt: new Date(now.getTime() - 200 * 60 * 60 * 1000).toISOString(),
      coolUntil: new Date(now.getTime() - 32 * 60 * 60 * 1000).toISOString(),
      historicalLow: 2999,
      necessityLevel: 4,
      purchaseReasons: ['分期免息，相当于白用', '可以提升生活品质/效率'],
      notPurchaseReasons: ['冷静期过了可能就不想要了', '其实不是刚需，只是一时冲动'],
      status: 'pending',
    },
  ];

  const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();

  const records: ExpenseRecord[] = [
    { id: 'r1', name: '优衣库 纯棉T恤 夏季新款', amount: 129, category: 'clothing', date: daysAgo(0), source: 'direct', platform: 'jd', paymentMethod: 'wechat', notes: '京东下单', createdAt: daysAgo(0) },
    { id: 'r2', name: '星巴克 拿铁咖啡 大杯', amount: 38, category: 'food', date: daysAgo(0), source: 'direct', platform: 'offline', paymentMethod: 'alipay', createdAt: daysAgo(0) },
    { id: 'r3', name: 'iPhone 15 Pro 256GB 原色钛金属', amount: 8999, category: 'electronics', date: daysAgo(1), source: 'pending', pendingItemId: 'old1', platform: 'tmall', paymentMethod: 'credit', installmentMonths: 12, notes: '官网购买，12期分期', createdAt: daysAgo(1) },
    { id: 'r4', name: '海底捞火锅 家庭聚餐', amount: 458, category: 'food', date: daysAgo(2), source: 'direct', platform: 'offline', paymentMethod: 'alipay', createdAt: daysAgo(2) },
    { id: 'r5', name: '无印良品 床上四件套', amount: 599, category: 'home', date: daysAgo(3), source: 'direct', platform: 'tmall', paymentMethod: 'alipay', createdAt: daysAgo(3) },
    { id: 'r6', name: '雅诗兰黛 小棕瓶精华 50ml', amount: 890, category: 'beauty', date: daysAgo(4), source: 'pending', pendingItemId: 'old2', platform: 'xiaohongshu', paymentMethod: 'wechat', createdAt: daysAgo(4) },
    { id: 'r7', name: 'Levi\'s 501 经典牛仔裤', amount: 799, category: 'clothing', date: daysAgo(5), source: 'direct', platform: 'taobao', paymentMethod: 'alipay', createdAt: daysAgo(5) },
    { id: 'r8', name: '三只松鼠 坚果大礼包', amount: 168, category: 'food', date: daysAgo(6), source: 'direct', platform: 'pdd', paymentMethod: 'wechat', createdAt: daysAgo(6) },
    { id: 'r9', name: 'Kindle Paperwhite 电子书阅读器', amount: 1099, category: 'electronics', date: daysAgo(7), source: 'pending', pendingItemId: 'old3', platform: 'jd', paymentMethod: 'jdpay', installmentMonths: 6, createdAt: daysAgo(7) },
    { id: 'r10', name: '阿迪达斯 运动短裤', amount: 249, category: 'sports', date: daysAgo(8), source: 'direct', platform: 'douyin', paymentMethod: 'alipay', createdAt: daysAgo(8) },
    { id: 'r11', name: '《三体》全集 精装典藏版', amount: 168, category: 'books', date: daysAgo(9), source: 'direct', platform: 'jd', paymentMethod: 'debit', createdAt: daysAgo(9) },
    { id: 'r12', name: 'ZARA 夏季连衣裙', amount: 399, category: 'clothing', date: daysAgo(10), source: 'direct', platform: 'tmall', paymentMethod: 'alipay', createdAt: daysAgo(10) },
    { id: 'r13', name: '美团外卖 午餐', amount: 45, category: 'food', date: daysAgo(0), source: 'direct', platform: 'other', paymentMethod: 'wechat', createdAt: daysAgo(0) },
    { id: 'r14', name: '叮咚买菜 生鲜食材', amount: 156, category: 'food', date: daysAgo(1), source: 'direct', platform: 'other', paymentMethod: 'alipay', createdAt: daysAgo(1) },
    { id: 'r15', name: '网易严选 记忆棉枕头', amount: 299, category: 'home', date: daysAgo(5), source: 'direct', platform: 'other', paymentMethod: 'alipay', createdAt: daysAgo(5) },
  ];

  const wishItems: WishItem[] = [
    {
      id: 'w1',
      name: 'Sony WH-1000XM5 头戴式降噪耳机',
      targetPrice: 2299,
      category: 'electronics',
      necessityLevel: 2,
      reasons: ['工作时需要降噪', '音质很好', '长途旅行必备'],
      remindDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
      createdAt: daysAgo(3),
    },
    {
      id: 'w2',
      name: '戴森 V15 无线吸尘器',
      targetPrice: 4990,
      category: 'home',
      necessityLevel: 3,
      reasons: ['家里打扫方便', '吸力强劲', '无线设计很方便'],
      status: 'active',
      createdAt: daysAgo(7),
    },
    {
      id: 'w3',
      name: 'iPad Pro 12.9英寸 M2芯片',
      targetPrice: 8999,
      category: 'electronics',
      necessityLevel: 4,
      reasons: ['可以画画', '看视频很爽', '工作便携'],
      remindDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
      createdAt: daysAgo(14),
    },
    {
      id: 'w4',
      name: 'Lululemon 瑜伽垫 5mm',
      targetPrice: 580,
      category: 'sports',
      necessityLevel: 2,
      reasons: ['最近在练瑜伽', '材质很舒服', '耐用性好'],
      status: 'purchased',
      createdAt: daysAgo(20),
    },
    {
      id: 'w5',
      name: '任天堂 Switch OLED 游戏机',
      targetPrice: 2599,
      category: 'electronics',
      necessityLevel: 5,
      reasons: ['可以和朋友一起玩', '有很多好玩的游戏', '休闲放松'],
      status: 'active',
      createdAt: daysAgo(10),
    },
  ];

  return { budgets, pendingItems, records, wishItems };
}

export function applyMockData() {
  const mock = generateMockData();
  
  localStorage.setItem('budget-storage', JSON.stringify({
    state: { budgets: mock.budgets, isLoaded: true },
    version: 0,
  }));
  
  localStorage.setItem('items-storage', JSON.stringify({
    state: { pendingItems: mock.pendingItems, wishItems: mock.wishItems, isLoaded: true },
    version: 0,
  }));
  
  localStorage.setItem('records-storage', JSON.stringify({
    state: { records: mock.records, isLoaded: true },
    version: 0,
  }));
  
  console.log('Mock data applied successfully!');
}
