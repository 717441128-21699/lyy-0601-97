export function parsePrice(text: string): number | null {
  if (!text) return null;

  const patterns = [
    /[￥¥]\s*([\d,]+\.?\d*)/,
    /([\d,]+\.?\d*)\s*[￥¥]/,
    /价格\s*[:：]\s*[￥¥]?\s*([\d,]+\.?\d*)/,
    /售价\s*[:：]\s*[￥¥]?\s*([\d,]+\.?\d*)/,
    /([\d,]+\.?\d*)\s*元/,
    /RMB\s*([\d,]+\.?\d*)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const priceStr = match[1].replace(/,/g, '');
      const price = parseFloat(priceStr);
      if (!isNaN(price) && price > 0) {
        return Math.round(price * 100) / 100;
      }
    }
  }

  return null;
}

export function parseProductName(doc?: Document): string {
  const document = doc || window.document;
  const selectors = [
    'h1[class*="title"]',
    'h1[class*="name"]',
    '.product-title',
    '.item-title',
    '.goods-title',
    '.sku-name',
    'title',
  ];

  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element && element.textContent) {
      return element.textContent.trim();
    }
  }

  return document.title || '未知商品';
}

export function parseProductImage(doc?: Document): string | undefined {
  const document = doc || window.document;
  const selectors = [
    'img[class*="main"]',
    'img[class*="preview"]',
    'img#main-image',
    '.product-img img',
    '.item-img img',
    'meta[property="og:image"]',
  ];

  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element) {
      const src = element.getAttribute('src') || element.getAttribute('content');
      if (src) {
        return src.startsWith('//') ? 'https:' + src : src;
      }
    }
  }

  return undefined;
}

export function detectProductPage(url: string): boolean {
  const productPatterns = [
    /item\.taobao\.com/,
    /detail\.tmall\.com/,
    /item\.jd\.com/,
    /goods\.pinduoduo\.com/,
    /amazon\.cn\/.*\/dp\//,
    /amazon\.cn\/gp\/product\//,
  ];

  return productPatterns.some(pattern => pattern.test(url));
}

export interface ProductInfo {
  name: string;
  price: number | null;
  imageUrl?: string;
  productUrl: string;
}

export function parseProductPage(): ProductInfo {
  const name = parseProductName();
  const pageText = document.body?.innerText || '';
  const price = parsePrice(pageText);
  const imageUrl = parseProductImage();

  return {
    name,
    price,
    imageUrl,
    productUrl: window.location.href,
  };
}
