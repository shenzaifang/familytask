/**
 * Supabase API 层
 * 使用 Supabase 作为数据源
 */

import {
  findAllTasks,
  createTask as createTaskRepo,
  completeTask as completeTaskRepo,
  getStarStats as getStarStatsRepo,
} from '../repositories/tasks.repository';
import type {
  Task,
  CreateTaskRequest,
  ApiResponse,
  StarStats,
} from '../types';

/**
 * 获取所有任务
 */
export async function getTasks(): Promise<ApiResponse<Task[]>> {
  return findAllTasks();
}

/**
 * 创建任务
 */
export async function createTask(
  request: CreateTaskRequest
): Promise<ApiResponse<Task>> {
  return createTaskRepo(request);
}

/**
 * 标记任务完成
 */
export async function completeTask(
  taskId: string
): Promise<ApiResponse<{ task: Task; starLog: { id: string; taskId: string; taskTitle: string; stars: number; timestamp: Date } }>> {
  return completeTaskRepo(taskId);
}

/**
 * 获取星星统计
 */
export async function getStarStats(): Promise<ApiResponse<StarStats>> {
  return getStarStatsRepo();
}

/**
 * 获取当前用户（Supabase 实现）
 */
export async function getCurrentUser(): Promise<ApiResponse<{ user: null }>> {
  return {
    data: { user: null },
    success: true,
  };
}
