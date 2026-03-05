/**
 * 任务状态管理
 * 使用 Zustand 实现轻量级状态管理
 */

import { create } from 'zustand';
import type { Task, CreateTaskRequest } from '../types';
import { api } from '../api';
import { useStars } from './useStars';

interface TasksState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  loadTasks: () => Promise<void>;
  createTask: (request: CreateTaskRequest) => Promise<Task | null>;
  completeTask: (taskId: string) => Promise<Task | null>;
  clearError: () => void;
}

export const useTasks = create<TasksState>((set) => ({
  tasks: [],
  isLoading: false,
  error: null,

  loadTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.getTasks();
      set({ tasks: response.data, isLoading: false });
    } catch {
      set({ isLoading: false, error: 'Failed to load tasks' });
    }
  },

  createTask: async (request) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.createTask(request);
      if (response.success) {
        set((state) => ({
          tasks: [...state.tasks, response.data],
          isLoading: false,
        }));
        return response.data;
      }
      set({ isLoading: false, error: response.error || 'Failed to create task' });
      return null;
    } catch {
      set({ isLoading: false, error: 'Failed to create task' });
      return null;
    }
  },

  completeTask: async (taskId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.completeTask(taskId);
      if (response.success) {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId ? response.data.task : t
          ),
          isLoading: false,
        }));
        // 完成任务后自动刷新星星统计
        const statsResponse = api.getStarStats();
        if (statsResponse.success) {
          useStars.setState({
            totalStars: statsResponse.data.totalStars,
            logs: statsResponse.data.logs,
          });
        }
        return response.data.task;
      }
      set({ isLoading: false, error: response.error || 'Failed to complete task' });
      return null;
    } catch {
      set({ isLoading: false, error: 'Failed to complete task' });
      return null;
    }
  },

  clearError: () => set({ error: null }),
}));
