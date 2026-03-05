/**
 * API 客户端封装
 * 根据环境变量选择使用 Mock API 或 Supabase
 */

import * as mockApi from './mock';
import * as supabaseApi from './supabase';

const useSupabase = import.meta.env.VITE_USE_SUPABASE === 'true';

export const api = useSupabase ? supabaseApi : mockApi;

// 导出类型
export type { ApiResponse, Task, StarLog, StarStats, CreateTaskRequest } from '../types';