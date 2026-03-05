/**
 * API 客户端封装
 * 可以轻松替换为真实 API 实现
 */

import * as mockApi from './mock';

export const api = mockApi;
export * from './mock';