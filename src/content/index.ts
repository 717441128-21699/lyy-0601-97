import { parseProductPage, detectProductPage } from '../shared/utils/parser';
import { formatCurrency } from '../shared/utils/calculator';
import type { Category } from '../shared/types';
import { getCategoryInfo } from '../shared/constants/categories';

let floatingPanel: HTMLElement | null = null;
let currentProduct: ReturnType<typeof parseProductPage> | null = null;
let currentCategory: Category = 'other';

function checkBudgetWithCategory(category: Category) {
  if (!currentProduct?.price) return;
  
  chrome.runtime.sendMessage(
    { type: 'CHECK_BUDGET', data: { amount: currentProduct.price, category } },
    (response) => {
      const statusEl = document.getElementById('sbp-status');
      if (statusEl && response) {
        const categoryInfo = getCategoryInfo(category);
        if (response.status === 'danger') {
          statusEl.className = 'sbp-warning';
          statusEl.innerHTML = `<span>⚠️</span><span>该商品将使您【${categoryInfo.name}】预算超支 ${Math.abs(response.remaining).toFixed(2)} 元，建议加入冷静期！</span>`;
        } else if (response.status === 'warning') {
          statusEl.innerHTML = `<span>⚡</span><span>本月【${categoryInfo.name}】预算已使用 ${response.percentage}%，请注意控制消费</span>`;
        } else {
          statusEl.innerHTML = `<span>✅</span><span>本月【${categoryInfo.name}】预算还剩 ${response.remaining.toFixed(2)} 元</span>`;
        }
      }
    }
  );
}

async function injectFloatingPanel() {
  if (floatingPanel || !detectProductPage(window.location.href)) return;

  try {
    const settings = await new Promise<any>((resolve) => {
      chrome.runtime.sendMessage({ type: 'GET_SETTINGS' }, resolve);
    });
    if (settings?.autoDetectProducts === false) {
      return;
    }
  } catch (e) {
    // 如果获取设置失败，默认显示
  }

  currentProduct = parseProductPage();
  if (!currentProduct.price) return;

  floatingPanel = document.createElement('div');
  floatingPanel.id = 'smart-budget-panel';
  floatingPanel.innerHTML = `
    <style>
      #smart-budget-panel {
        position: fixed;
        top: 20px;
        right: 20px;
        width: 300px;
        background: white;
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.15);
        z-index: 2147483647;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        animation: slideIn 0.3s ease-out;
      }
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      .sbp-header {
        padding: 12px 16px;
        background: linear-gradient(135deg, #1E3A5F, #334E68);
        color: white;
        border-radius: 12px 12px 0 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .sbp-title {
        font-weight: 600;
        font-size: 14px;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .sbp-close {
        cursor: pointer;
        opacity: 0.8;
        padding: 4px;
        border-radius: 4px;
        transition: all 0.2s;
      }
      .sbp-close:hover { opacity: 1; background: rgba(255,255,255,0.2); }
      .sbp-body { padding: 16px; }
      .sbp-product {
        display: flex;
        gap: 12px;
        margin-bottom: 12px;
      }
      .sbp-product-img {
        width: 60px;
        height: 60px;
        border-radius: 8px;
        object-fit: cover;
        background: #f1f5f9;
      }
      .sbp-product-info { flex: 1; min-width: 0; }
      .sbp-product-name {
        font-size: 13px;
        color: #1e293b;
        font-weight: 500;
        line-height: 1.4;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        margin-bottom: 4px;
      }
      .sbp-product-price {
        font-size: 18px;
        font-weight: 700;
        color: #E74C3C;
        font-family: 'JetBrains Mono', monospace;
      }
      .sbp-warning {
        padding: 10px 12px;
        background: #FDF2F2;
        border: 1px solid #FECACA;
        border-radius: 8px;
        margin-bottom: 12px;
        font-size: 12px;
        color: #C0392B;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .sbp-safe {
        padding: 10px 12px;
        background: #ECFDF5;
        border: 1px solid #A7F3D0;
        border-radius: 8px;
        margin-bottom: 12px;
        font-size: 12px;
        color: #047857;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .sbp-actions {
        display: flex;
        gap: 8px;
      }
      .sbp-btn {
        flex: 1;
        padding: 10px 14px;
        border: none;
        border-radius: 8px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
      }
      .sbp-btn-primary {
        background: #1E3A5F;
        color: white;
      }
      .sbp-btn-primary:hover { background: #334E68; }
      .sbp-btn-secondary {
        background: #F39C12;
        color: white;
      }
      .sbp-btn-secondary:hover { background: #D68910; }
      .sbp-category {
        margin-top: 12px;
      }
      .sbp-category-label {
        font-size: 12px;
        color: #64748b;
        margin-bottom: 6px;
      }
      .sbp-category-select {
        width: 100%;
        padding: 8px 12px;
        border: 1px solid #e2e8f0;
        border-radius: 6px;
        font-size: 13px;
        background: white;
        cursor: pointer;
      }
    </style>
    <div class="sbp-header">
      <div class="sbp-title">
        <span>💰</span>
        <span>智慧记账提醒</span>
      </div>
      <div class="sbp-close" id="sbp-close">✕</div>
    </div>
    <div class="sbp-body">
      <div class="sbp-product">
        ${currentProduct.imageUrl ? `<img class="sbp-product-img" src="${currentProduct.imageUrl}" alt="" />` : '<div class="sbp-product-img"></div>'}
        <div class="sbp-product-info">
          <div class="sbp-product-name">${currentProduct.name}</div>
          <div class="sbp-product-price">${formatCurrency(currentProduct.price)}</div>
        </div>
      </div>
      <div class="sbp-category">
        <div class="sbp-category-label">选择商品分类</div>
        <select class="sbp-category-select" id="sbp-category">
          <option value="clothing">服饰鞋包</option>
          <option value="electronics">数码电子</option>
          <option value="food">食品餐饮</option>
          <option value="beauty">美妆个护</option>
          <option value="home">家居生活</option>
          <option value="sports">运动户外</option>
          <option value="books">图书文娱</option>
          <option value="other">其他消费</option>
        </select>
      </div>
      <div class="sbp-safe" id="sbp-status">
        <span>✅</span>
        <span>预算检查中...</span>
      </div>
      <div class="sbp-actions">
        <button class="sbp-btn sbp-btn-secondary" id="sbp-cooling">
          ⏰ 加入冷静期
        </button>
        <button class="sbp-btn sbp-btn-primary" id="sbp-record">
          ✓ 直接记账
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(floatingPanel);

  document.getElementById('sbp-close')?.addEventListener('click', () => {
    floatingPanel?.remove();
    floatingPanel = null;
  });

  document.getElementById('sbp-cooling')?.addEventListener('click', () => {
    const category = (document.getElementById('sbp-category') as HTMLSelectElement).value as Category;
    chrome.runtime.sendMessage({
      type: 'ADD_PENDING_ITEM',
      data: {
        ...currentProduct,
        category,
        coolingHours: 24,
      },
    });
    showToast('已加入冷静期，请理性消费 💭');
    floatingPanel?.remove();
    floatingPanel = null;
  });

  document.getElementById('sbp-record')?.addEventListener('click', () => {
    const category = (document.getElementById('sbp-category') as HTMLSelectElement).value as Category;
    chrome.runtime.sendMessage({
      type: 'ADD_RECORD',
      data: {
        name: currentProduct?.name || '网购消费',
        amount: currentProduct?.price || 0,
        category,
        date: new Date().toISOString(),
        source: 'direct',
        notes: currentProduct?.productUrl,
      },
    });
    showToast('已记录消费 ✅');
    floatingPanel?.remove();
    floatingPanel = null;
  });

  document.getElementById('sbp-category')?.addEventListener('change', (e) => {
    const category = (e.target as HTMLSelectElement).value as Category;
    currentCategory = category;
    checkBudgetWithCategory(category);
  });

  checkBudgetWithCategory(currentCategory);
}

function showToast(message: string) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    bottom: 30px;
    left: 50%;
    transform: translateX(-50%);
    padding: 12px 24px;
    background: #1E3A5F;
    color: white;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    z-index: 2147483648;
    animation: toastIn 0.3s ease-out;
    box-shadow: 0 4px 20px rgba(0,0,0,0.2);
  `;
  toast.textContent = message;
  
  const style = document.createElement('style');
  style.textContent = `
    @keyframes toastIn {
      from { transform: translateX(-50%) translateY(20px); opacity: 0; }
      to { transform: translateX(-50%) translateY(0); opacity: 1; }
    }
  `;
  document.head.appendChild(style);
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.transition = 'opacity 0.3s, transform 0.3s';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(-20px)';
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectFloatingPanel);
} else {
  injectFloatingPanel();
}
