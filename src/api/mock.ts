/**
 * Mock API 层
 * 使用内存存储和 localStorage 持久化
 */

import type {
  Task,
  StarLog,
  StarStats,
  CreateTaskRequest,
  ApiResponse,
} from '../types';
import { generateId, generateTimestamp } from '../utils/id';
import { STORAGE_KEYS, getFromStorage, saveToStorage, removeFromStorage } from '../utils/storage';

// 内存存储（初始化时从 localStorage 加载）
let tasks: Task[] = [];
let starLogs: StarLog[] = [];

/**
 * 初始化数据
 */
function initializeData(): void {
  const storedTasks = getFromStorage<Task[]>(STORAGE_KEYS.TASKS);
  const storedLogs = getFromStorage<StarLog[]>(STORAGE_KEYS.STAR_LOGS);

  if (storedTasks) {
    tasks = storedTasks.map(
      (task): Task => ({
        ...task,
        createdAt: new Date(task.createdAt),
        completedAt: task.completedAt ? new Date(task.completedAt) : undefined,
      })
    );
  }

  if (storedLogs) {
    starLogs = storedLogs.map(
      (log): StarLog => ({
        ...log,
        timestamp: new Date(log.timestamp),
      })
    );
  }
}

/**
 * 持久化数据
 */
function persistData(): void {
  saveToStorage(STORAGE_KEYS.TASKS, tasks);
  saveToStorage(STORAGE_KEYS.STAR_LOGS, starLogs);
}

// 初始化
initializeData();

/**
 * 获取所有任务
 */
export function getTasks(): ApiResponse<Task[]> {
  return {
    data: [...tasks],
    success: true,
  };
}

/**
 * 创建任务
 */
export function createTask(request: CreateTaskRequest): ApiResponse<Task> {
  const newTask: Task = {
    id: generateId(),
    title: request.title,
    rewardStars: request.rewardStars,
    completed: false,
    createdAt: generateTimestamp(),
  };

  tasks = [...tasks, newTask];
  persistData();

  return {
    data: newTask,
    success: true,
  };
}

/**
 * 标记任务完成
 */
export function completeTask(taskId: string): ApiResponse<{ task: Task; starLog: StarLog }> {
  const taskIndex = tasks.findIndex((t) => t.id === taskId);

  if (taskIndex === -1) {
    return {
      data: {} as { task: Task; starLog: StarLog },
      success: false,
      error: 'Task not found',
    };
  }

  const task = tasks[taskIndex];
  if (task.completed) {
    return {
      data: {} as { task: Task; starLog: StarLog },
      success: false,
      error: 'Task already completed',
    };
  }

  const completedTask: Task = {
    ...task,
    completed: true,
    completedAt: generateTimestamp(),
  };

  tasks = [
    ...tasks.slice(0, taskIndex),
    completedTask,
    ...tasks.slice(taskIndex + 1),
  ];

  const newLog: StarLog = {
    id: generateId(),
    taskId: completedTask.id,
    taskTitle: completedTask.title,
    stars: completedTask.rewardStars,
    timestamp: generateTimestamp(),
  };

  starLogs = [newLog, ...starLogs];
  persistData();

  return {
    data: { task: completedTask, starLog: newLog },
    success: true,
  };
}

/**
 * 获取星星统计
 */
export function getStarStats(): ApiResponse<StarStats> {
  const totalStars = starLogs.reduce((sum, log) => sum + log.stars, 0);

  return {
    data: {
      totalStars,
      logs: [...starLogs],
    },
    success: true,
  };
}

/**
 * 获取当前用户（Mock 实现，返回空用户）
 */
export function getCurrentUser(): ApiResponse<{ user: null }> {
  return {
    data: { user: null },
    success: true,
  };
}

/**
 * 清除所有数据（用于测试重置）
 */
export function clearAllData(): void {
  tasks = [];
  starLogs = [];
  removeFromStorage(STORAGE_KEYS.TASKS);
  removeFromStorage(STORAGE_KEYS.STAR_LOGS);
}
