/**
 * 本地存储工具
 * 使用不可变性原则，总是返回新对象
 */

const STORAGE_KEYS = {
  TASKS: 'familytasks:tasks',
  STAR_LOGS: 'familytasks:starLogs',
} as const;

/**
 * 从本地存储获取数据
 */
export function getFromStorage<T>(key: string): T | null {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
}

/**
 * 保存数据到本地存储
 */
export function saveToStorage<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

/**
 * 从本地存储移除数据
 */
export function removeFromStorage(key: string): void {
  localStorage.removeItem(key);
}

export { STORAGE_KEYS };
