/**
 * 星星状态管理
 * 使用 Zustand 实现轻量级状态管理
 */

import { create } from 'zustand';
import type { StarLog } from '../types';
import { api } from '../api/index';

interface StarsState {
  totalStars: number;
  logs: StarLog[];
  isLoading: boolean;
  error: string | null;
  loadStats: () => Promise<void>;
  refreshStats: () => Promise<void>;
  clearError: () => void;
}

export const useStars = create<StarsState>((set) => ({
  totalStars: 0,
  logs: [],
  isLoading: false,
  error: null,

  loadStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.getStarStats();
      set({
        totalStars: response.data.totalStars,
        logs: response.data.logs,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false, error: 'Failed to load stats' });
    }
  },

  refreshStats: async () => {
    try {
      const response = await api.getStarStats();
      set({
        totalStars: response.data.totalStars,
        logs: response.data.logs,
      });
    } catch {
      // 静默失败，不显示错误
    }
  },

  clearError: () => set({ error: null }),
}));
