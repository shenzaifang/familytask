/**
 * ID 工具函数测试
 */

import { describe, it, expect } from 'vitest';
import { generateId, generateTimestamp } from './id';

describe('generateId', () => {
  it('应该生成唯一的 ID', () => {
    const id1 = generateId();
    const id2 = generateId();

    expect(id1).toBeDefined();
    expect(id2).toBeDefined();
    expect(id1).not.toBe(id2);
  });

  it('生成的 ID 应该是有效的 UUID 格式', () => {
    const id = generateId();
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    expect(uuidRegex.test(id)).toBe(true);
  });
});

describe('generateTimestamp', () => {
  it('应该生成当前时间', () => {
    const before = new Date();
    const timestamp = generateTimestamp();
    const after = new Date();

    expect(timestamp.getTime()).toBeGreaterThanOrEqual(before.getTime());
    expect(timestamp.getTime()).toBeLessThanOrEqual(after.getTime());
  });

  it('返回的应该是 Date 对象', () => {
    const timestamp = generateTimestamp();

    expect(timestamp).toBeInstanceOf(Date);
  });
});
