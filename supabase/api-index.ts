/**
 * API 层导出
 * 根据环境变量选择使用 Mock API 还是 Supabase
 */

import type {
  Task,
  StarLog,
  StarStats,
  CreateTaskRequest,
  ApiResponse,
} from '../types';

// 导出类型
export type { Task, StarLog, StarStats, CreateTaskRequest, ApiResponse };

// 检查是否启用 Supabase
const USE_SUPABASE = import.meta.env.VITE_USE_SUPABASE === 'true';

if (USE_SUPABASE) {
  // 使用 Supabase API
  export async function getTasks(): Promise<ApiResponse<Task[]>> {
    const { getTasks } = await import('./api');
    return getTasks();
  }

  export async function createTask(request: CreateTaskRequest): Promise<ApiResponse<Task>> {
    const { createTask } = await import('./api');
    return createTask(request);
  }

  export async function completeTask(taskId: string): Promise<ApiResponse<{ task: Task; starLog: StarLog }>> {
    const { completeTask } = await import('./api');
    return completeTask(taskId);
  }

  export async function getStarStats(): Promise<ApiResponse<StarStats>> {
    const { getStarStats } = await import('./api');
    return getStarStats();
  }

  export async function getCurrentUser() {
    const { getCurrentUser } = await import('./api');
    return getCurrentUser();
  }

  export async function getSession() {
    const { getSession } = await import('./api');
    return getSession();
  }

  export async function signOut() {
    const { signOut } = await import('./api');
    return signOut();
  }

  console.log('🟢 Using Supabase API');
} else {
  // 使用 Mock API
  export async function getTasks(): Promise<ApiResponse<Task[]>> {
    const { getTasks } = await import('../api/mock');
    return getTasks();
  }

  export async function createTask(request: CreateTaskRequest): Promise<ApiResponse<Task>> {
    const { createTask } = await import('../api/mock');
    return createTask(request);
  }

  export async function completeTask(taskId: string): Promise<ApiResponse<{ task: Task; starLog: StarLog }>> {
    const { completeTask } = await import('../api/mock');
    return completeTask(taskId);
  }

  export async function getStarStats(): Promise<ApiResponse<StarStats>> {
    const { getStarStats } = await import('../api/mock');
    return getStarStats();
  }

  export async function getCurrentUser() {
    return { user: null };
  }

  export async function getSession() {
    return { session: null };
  }

  export async function signOut() {
    // Mock 不需要登出
    console.log('Mock: signOut called');
  }

  console.log('🟡 Using Mock API');
}
