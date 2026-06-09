import { useBudgetStore } from '../shared/store/budgetStore';
import { useItemsStore } from '../shared/store/itemsStore';
import { useRecordsStore } from '../shared/store/recordsStore';
import { useSettingsStore } from '../shared/store/settingsStore';
import { checkBudgetStatus } from '../shared/utils/calculator';
import type { ExpenseRecord } from '../shared/types';

interface Message {
  type: string;
  data: any;
}

chrome.runtime.onInstalled.addListener(() => {
  initializeStores();
  setupAlarms();
});

chrome.runtime.onStartup.addListener(() => {
  initializeStores();
});

async function initializeStores() {
  await Promise.all([
    useBudgetStore.getState().loadBudgets(),
    useItemsStore.getState().loadItems(),
    useRecordsStore.getState().loadRecords(),
    useSettingsStore.getState().loadSettings(),
  ]);
}

function setupAlarms() {
  chrome.alarms.clearAll();
  chrome.alarms.create('check-cooling-items', { periodInMinutes: 30 });
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'check-cooling-items') {
    await checkCoolingItems();
  }
});

async function checkCoolingItems() {
  await initializeStores();
  const { pendingItems } = useItemsStore.getState();
  const now = new Date();

  for (const item of pendingItems) {
    if (item.status !== 'pending') continue;
    
    const coolUntil = new Date(item.coolUntil);
    const diffHours = (coolUntil.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (diffHours <= 0) {
      const settings = useSettingsStore.getState().settings;
      if (settings.reminderNotifications) {
        chrome.notifications.create(`cooling-done-${item.id}`, {
          type: 'basic',
          iconUrl: 'assets/icons/icon-128.png',
          title: '冷静期结束 ⏰',
          message: `「${item.name.substring(0, 30)}...」的冷静期已结束，请确认是否购买。`,
          buttons: [
            { title: '确认购买 ✓' },
            { title: '再想想 🤔' },
          ],
          requireInteraction: true,
        });
      }
    } else if (diffHours <= 1 && diffHours > 0.5) {
      const settings = useSettingsStore.getState().settings;
      if (settings.reminderNotifications) {
        chrome.notifications.create(`cooling-soon-${item.id}`, {
          type: 'basic',
          iconUrl: 'assets/icons/icon-128.png',
          title: '冷静期即将结束',
          message: `「${item.name.substring(0, 30)}...」还有约${Math.round(diffHours * 60)}分钟冷静期结束。`,
        });
      }
    }
  }
}

chrome.notifications.onButtonClicked.addListener(async (notificationId, buttonIndex) => {
  if (notificationId.startsWith('cooling-done-')) {
    const itemId = notificationId.replace('cooling-done-', '');
    if (buttonIndex === 0) {
      const { confirmItem } = useItemsStore.getState();
      const result = await confirmItem(itemId);
      if (result.confirmed && result.item) {
        const { addRecord } = useRecordsStore.getState();
        await addRecord({
          name: result.item.name,
          amount: result.item.couponValue ? result.item.price - result.item.couponValue : result.item.price,
          category: result.item.category,
          date: new Date().toISOString(),
          source: 'pending',
          pendingItemId: result.item.id,
          notes: result.item.productUrl,
        });
      }
    }
  }
});

chrome.runtime.onMessage.addListener((message: Message, sender, sendResponse) => {
  handleMessage(message).then(sendResponse);
  return true;
});

async function handleMessage(message: Message): Promise<any> {
  await initializeStores();

  switch (message.type) {
    case 'CHECK_BUDGET': {
      const { amount, category } = message.data;
      const budgets = useBudgetStore.getState().budgets;
      const settings = useSettingsStore.getState().settings;
      const result = checkBudgetStatus(category || 'other', amount, budgets, settings);
      return result;
    }

    case 'ADD_PENDING_ITEM': {
      const { addPendingItem } = useItemsStore.getState();
      const { name, price, imageUrl, productUrl, category, coolingHours } = message.data;
      await addPendingItem({
        name,
        price,
        imageUrl,
        productUrl,
        category,
        coolingHours,
      });
      return { success: true };
    }

    case 'ADD_RECORD': {
      const { addRecord } = useRecordsStore.getState();
      await addRecord(message.data as Omit<ExpenseRecord, 'id' | 'createdAt'>);
      return { success: true };
    }

    case 'GET_PENDING_ITEMS': {
      return useItemsStore.getState().pendingItems;
    }

    case 'GET_BUDGETS': {
      return useBudgetStore.getState().budgets;
    }

    case 'GET_TODAY_SPENT': {
      return useRecordsStore.getState().getTodaySpent();
    }

    case 'GET_SETTINGS': {
      return useSettingsStore.getState().settings;
    }

    case 'ADD_HISTORICAL_RECORD': {
      const { addHistoricalRecord } = useRecordsStore.getState();
      await addHistoricalRecord(message.data as Omit<ExpenseRecord, 'id' | 'createdAt'>);
      return { success: true };
    }

    case 'DELETE_HISTORICAL_RECORD': {
      const { deleteHistoricalRecord } = useRecordsStore.getState();
      await deleteHistoricalRecord(message.data.id);
      return { success: true };
    }

    default:
      return { error: 'Unknown message type' };
  }
}

chrome.action.onClicked.addListener((tab) => {
  if (tab.url && detectProductPage(tab.url)) {
    chrome.tabs.sendMessage(tab.id!, { type: 'TOGGLE_PANEL' });
  }
});

function detectProductPage(url: string): boolean {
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
