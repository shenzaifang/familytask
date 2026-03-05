/**
 * 存储工具函数测试
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getFromStorage, saveToStorage, removeFromStorage, STORAGE_KEYS } from './storage';

describe('存储工具函数', () => {
  beforeEach(() => {
    // 清理 localStorage
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('saveToStorage 和 getFromStorage', () => {
    it('应该保存和获取字符串', () => {
      saveToStorage('test-key', 'test-value');
      const result = getFromStorage('test-key');

      expect(result).toBe('test-value');
    });

    it('应该保存和获取对象', () => {
      const testData = { foo: 'bar', num: 123 };
      saveToStorage('test-key', testData);
      const result = getFromStorage('test-key');

      expect(result).toEqual(testData);
    });

    it('应该保存和获取数组', () => {
      const testData = [1, 2, 3, { foo: 'bar' }];
      saveToStorage('test-key', testData);
      const result = getFromStorage('test-key');

      expect(result).toEqual(testData);
    });

    it('当键不存在时应该返回 null', () => {
      const result = getFromStorage('non-existent-key');

      expect(result).toBeNull();
    });

    it('应该覆盖已有数据', () => {
      saveToStorage('test-key', 'first-value');
      saveToStorage('test-key', 'second-value');
      const result = getFromStorage('test-key');

      expect(result).toBe('second-value');
    });
  });

  describe('removeFromStorage', () => {
    it('应该删除存储的数据', () => {
      saveToStorage('test-key', 'test-value');
      removeFromStorage('test-key');
      const result = getFromStorage('test-key');

      expect(result).toBeNull();
    });

    it('删除不存在的键不应该报错', () => {
      expect(() => removeFromStorage('non-existent-key')).not.toThrow();
    });
  });

  describe('STORAGE_KEYS', () => {
    it('应该包含正确的键值', () => {
      expect(STORAGE_KEYS.TASKS).toBe('familytasks:tasks');
      expect(STORAGE_KEYS.STAR_LOGS).toBe('familytasks:starLogs');
    });
  });
});
