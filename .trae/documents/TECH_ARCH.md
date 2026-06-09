## 1. 架构设计

```mermaid
graph TB
    subgraph "浏览器扩展"
        A["Popup (弹出面板)"]
        B["Options (设置页面)"]
        C["Content Script (页面注入)"]
        D["Background Service Worker"]
    end
    
    subgraph "数据存储"
        E["chrome.storage.local"]
        F["chrome.storage.sync"]
    end
    
    subgraph "核心模块"
        G["预算管理模块"]
        H["商品识别模块"]
        I["冷静期管理模块"]
        J["消费记录模块"]
        K["报表分析模块"]
        L["提醒规则模块"]
    end
    
    subgraph "UI组件库"
        M["React组件"]
        N["Chart.js图表"]
        O["Tailwind CSS样式"]
    end
    
    A --> D
    B --> D
    C --> D
    D --> G & H & I & J & K & L
    G & H & I & J & K & L --> E & F
    A & B --> M & N & O
```

## 2. 技术描述

- **前端框架**: React 18 + TypeScript 5
- **构建工具**: Vite 5 + @crxjs/vite-plugin (Chrome Extension V3构建)
- **样式方案**: Tailwind CSS 3.4
- **状态管理**: Zustand 4 (轻量状态管理)
- **图表库**: Chart.js 4 + react-chartjs-2
- **图标库**: Lucide React (线性简约图标)
- **浏览器扩展**: Chrome Extension Manifest V3
- **数据持久化**: chrome.storage.local (本地数据) + chrome.storage.sync (跨设备同步配置)
- **日期处理**: date-fns 3

## 3. 项目结构

```
src/
├── manifest.json              # 扩展清单文件
├── popup/                     # 弹出面板 (380x520)
│   ├── index.html
│   ├── App.tsx
│   └── main.tsx
├── options/                   # 选项页（全功能界面）
│   ├── index.html
│   ├── App.tsx
│   ├── main.tsx
│   └── pages/
│       ├── Budget.tsx         # 预算设置
│       ├── PendingItems.tsx   # 商品暂存
│       ├── Records.tsx        # 消费记录
│       ├── Wishlist.tsx       # 愿望清单
│       ├── Reports.tsx        # 月度报表
│       └── Settings.tsx       # 提醒规则
├── background/                # Service Worker
│   └── index.ts
├── content/                   # 页面注入脚本
│   └── index.ts               # 电商页面商品识别
├── shared/                    # 共享模块
│   ├── store/                 # Zustand状态管理
│   │   ├── budgetStore.ts
│   │   ├── itemsStore.ts
│   │   ├── recordsStore.ts
│   │   └── settingsStore.ts
│   ├── components/            # 共享UI组件
│   │   ├── BudgetRing.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── CategoryIcon.tsx
│   │   └── NavTabs.tsx
│   ├── utils/                 # 工具函数
│   │   ├── storage.ts
│   │   ├── calculator.ts      # 分期计算、预算检查
│   │   ├── parser.ts          # 商品价格解析
│   │   └── exporter.ts        # CSV/Excel导出
│   ├── types/                 # TypeScript类型定义
│   │   └── index.ts
│   └── constants/             # 常量配置
│       └── categories.ts      # 消费品类定义
└── assets/                    # 静态资源
    └── icons/                 # 扩展图标
```

## 4. 数据模型

### 4.1 数据定义

```mermaid
erDiagram
    BUDGET {
        string id PK
        string category
        number limit
        number spent
        string period
        string createdAt
    }
    
    PENDING_ITEM {
        string id PK
        string name
        number price
        string imageUrl
        string productUrl
        string category
        number coolingHours
        Date createdAt
        Date coolUntil
        number historicalLow
        string couponCode
        number couponValue
        string necessityLevel
        string[] purchaseReasons
        string[] notPurchaseReasons
        string status "pending|confirmed|cancelled"
    }
    
    EXPENSE_RECORD {
        string id PK
        string name
        number amount
        string category
        Date date
        string source "direct|pending"
        string pendingItemId FK
        string notes
        string createdAt
    }
    
    WISH_ITEM {
        string id PK
        string name
        number targetPrice
        string category
        string necessityLevel "1-5"
        string[] reasons
        Date remindDate
        string status "active|purchased|cancelled"
        string createdAt
    }
    
    SETTINGS {
        string defaultCoolingHours
        number overspendThreshold
        number[] installmentRates
        boolean autoDetectProducts
        boolean reminderNotifications
    }
```

### 4.2 核心类型定义

```typescript
// 消费品类
type Category = 'clothing' | 'electronics' | 'food' | 'beauty' | 'home' | 'sports' | 'books' | 'other';

// 预算
interface Budget {
  id: string;
  category: Category;
  limit: number;
  spent: number;
  period: 'monthly';
  createdAt: string;
}

// 暂存商品
interface PendingItem {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  productUrl?: string;
  category: Category;
  coolingHours: number;
  createdAt: Date;
  coolUntil: Date;
  historicalLow?: number;
  couponCode?: string;
  couponValue?: number;
  necessityLevel?: 1 | 2 | 3 | 4 | 5;
  purchaseReasons: string[];
  notPurchaseReasons: string[];
  status: 'pending' | 'confirmed' | 'cancelled';
}

// 消费记录
interface ExpenseRecord {
  id: string;
  name: string;
  amount: number;
  category: Category;
  date: Date;
  source: 'direct' | 'pending';
  pendingItemId?: string;
  notes?: string;
  createdAt: string;
}

// 愿望清单
interface WishItem {
  id: string;
  name: string;
  targetPrice: number;
  category: Category;
  necessityLevel: 1 | 2 | 3 | 4 | 5;
  reasons: string[];
  remindDate?: Date;
  status: 'active' | 'purchased' | 'cancelled';
  createdAt: string;
}

// 设置
interface Settings {
  defaultCoolingHours: number;
  overspendThreshold: number;
  installmentRates: { months: number; rate: number }[];
  autoDetectProducts: boolean;
  reminderNotifications: boolean;
}
```

## 5. 核心API定义

### 5.1 存储操作

```typescript
// 预算管理
interface BudgetStore {
  budgets: Budget[];
  totalBudget: number;
  totalSpent: number;
  remaining: number;
  addBudget: (category: Category, limit: number) => void;
  updateBudget: (id: string, limit: number) => void;
  deleteBudget: (id: string) => void;
  checkOverspend: (category: Category, amount: number) => boolean;
}

// 商品管理
interface ItemsStore {
  pendingItems: PendingItem[];
  addPendingItem: (item: Omit<PendingItem, 'id' | 'createdAt' | 'coolUntil' | 'status'>) => void;
  confirmItem: (id: string) => void;
  cancelItem: (id: string) => void;
  moveToWishlist: (id: string) => void;
}

// 记录管理
interface RecordsStore {
  records: ExpenseRecord[];
  addRecord: (record: Omit<ExpenseRecord, 'id' | 'createdAt'>) => void;
  deleteRecord: (id: string) => void;
  getMonthlySummary: (year: number, month: number) => MonthlySummary;
  exportToCSV: () => string;
}
```

### 5.2 工具函数

```typescript
// 价格解析
function parsePrice(text: string): number | null;

// 分期计算
function calculateInstallment(price: number, months: number, annualRate: number): {
  monthlyPayment: number;
  totalInterest: number;
  totalPayment: number;
};

// 预算检查
function checkBudgetStatus(category: Category, amount: number): {
  status: 'safe' | 'warning' | 'danger';
  remaining: number;
  percentage: number;
};

// CSV导出
function exportRecordsToCSV(records: ExpenseRecord[]): string;
```

## 6. 扩展清单 (manifest.json)

```json
{
  "manifest_version": 3,
  "name": "智慧记账 - 理性消费助手",
  "version": "1.0.0",
  "description": "网购下单前提醒预算和冲动消费，帮助您建立健康消费习惯",
  "permissions": [
    "storage",
    "activeTab",
    "scripting",
    "notifications"
  ],
  "host_permissions": [
    "*://*.taobao.com/*",
    "*://*.tmall.com/*",
    "*://*.jd.com/*",
    "*://*.pinduoduo.com/*",
    "*://*.amazon.cn/*"
  ],
  "action": {
    "default_popup": "popup/index.html",
    "default_title": "智慧记账"
  },
  "options_page": "options/index.html",
  "background": {
    "service_worker": "background/index.ts"
  },
  "content_scripts": [
    {
      "matches": [
        "*://*.taobao.com/*",
        "*://*.tmall.com/*",
        "*://*.jd.com/*",
        "*://*.pinduoduo.com/*",
        "*://*.amazon.cn/*"
      ],
      "js": ["content/index.ts"],
      "run_at": "document_idle"
    }
  ]
}
```
