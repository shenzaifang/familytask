/**
 * Mock API 层测试
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  getTasks,
  createTask,
  completeTask,
  getStarStats,
  clearAllData,
} from './mock';
import type { CreateTaskRequest } from '../types';

describe('Mock API', () => {
  beforeEach(() => {
    clearAllData();
  });

  afterEach(() => {
    clearAllData();
  });

  describe('getTasks', () => {
    it('初始应该返回空数组', () => {
      const response = getTasks();

      expect(response.success).toBe(true);
      expect(response.data).toEqual([]);
    });

    it('应该返回创建的任务', () => {
      createTask({ title: '测试任务', rewardStars: 5 });
      createTask({ title: '另一个任务', rewardStars: 3 });

      const response = getTasks();

      expect(response.success).toBe(true);
      expect(response.data).toHaveLength(2);
      expect(response.data[0].title).toBe('测试任务');
      expect(response.data[1].title).toBe('另一个任务');
    });
  });

  describe('createTask', () => {
    it('应该创建新任务', () => {
      const request: CreateTaskRequest = {
        title: '新任务',
        rewardStars: 5,
      };

      const response = createTask(request);

      expect(response.success).toBe(true);
      expect(response.data.title).toBe('新任务');
      expect(response.data.rewardStars).toBe(5);
      expect(response.data.completed).toBe(false);
      expect(response.data.id).toBeDefined();
      expect(response.data.createdAt).toBeInstanceOf(Date);
    });

    it('应该为每个任务生成唯一的 ID', () => {
      const task1 = createTask({ title: '任务1', rewardStars: 1 });
      const task2 = createTask({ title: '任务2', rewardStars: 2 });

      expect(task1.data.id).not.toBe(task2.data.id);
    });

    it('应该正确设置创建时间', () => {
      const before = new Date();
      const response = createTask({ title: '任务', rewardStars: 1 });
      const after = new Date();

      expect(response.data.createdAt.getTime()).toBeGreaterThanOrEqual(before.getTime());
      expect(response.data.createdAt.getTime()).toBeLessThanOrEqual(after.getTime());
    });
  });

  describe('completeTask', () => {
    it('应该标记任务为完成', () => {
      const task = createTask({ title: '任务', rewardStars: 5 });
      const response = completeTask(task.data.id);

      expect(response.success).toBe(true);
      expect(response.data.task.completed).toBe(true);
      expect(response.data.task.completedAt).toBeDefined();
    });

    it('应该在完成时创建星星日志', () => {
      const task = createTask({ title: '任务', rewardStars: 5 });
      completeTask(task.data.id);

      const stats = getStarStats();

      expect(stats.data.totalStars).toBe(5);
      expect(stats.data.logs).toHaveLength(1);
      expect(stats.data.logs[0].taskId).toBe(task.data.id);
      expect(stats.data.logs[0].stars).toBe(5);
    });

    it('不应该允许重复完成任务', () => {
      const task = createTask({ title: '任务', rewardStars: 5 });
      completeTask(task.data.id);
      const response = completeTask(task.data.id);

      expect(response.success).toBe(false);
      expect(response.error).toBe('Task already completed');
    });

    it('对不存在的任务应该返回错误', () => {
      const response = completeTask('non-existent-id');

      expect(response.success).toBe(false);
      expect(response.error).toBe('Task not found');
    });

    it('完成时间应该在创建时间之后', () => {
      const task = createTask({ title: '任务', rewardStars: 5 });
      const response = completeTask(task.data.id);

      expect(response.data.task.completedAt!.getTime()).toBeGreaterThanOrEqual(
        task.data.createdAt.getTime()
      );
    });
  });

  describe('getStarStats', () => {
    it('初始应该返回零颗星星', () => {
      const response = getStarStats();

      expect(response.success).toBe(true);
      expect(response.data.totalStars).toBe(0);
      expect(response.data.logs).toEqual([]);
    });

    it('应该正确计算总星星数', () => {
      const task1 = createTask({ title: '任务1', rewardStars: 5 });
      createTask({ title: '任务2', rewardStars: 3 });
      completeTask(task1.data.id);

      const response = getStarStats();

      expect(response.data.totalStars).toBe(5);
    });

    it('日志应该按时间倒序排列', () => {
      const task1 = createTask({ title: '任务1', rewardStars: 1 });
      completeTask(task1.data.id);

      const task2 = createTask({ title: '任务2', rewardStars: 2 });
      completeTask(task2.data.id);

      const stats = getStarStats();

      expect(stats.data.logs[0].taskId).toBe(task2.data.id);
      expect(stats.data.logs[1].taskId).toBe(task1.data.id);
    });

    it('日志应该包含正确的信息', () => {
      const task = createTask({ title: '测试任务', rewardStars: 5 });
      completeTask(task.data.id);

      const stats = getStarStats();

      expect(stats.data.logs[0]).toMatchObject({
        taskId: task.data.id,
        taskTitle: '测试任务',
        stars: 5,
      });
      expect(stats.data.logs[0].timestamp).toBeInstanceOf(Date);
    });
  });

  describe('clearAllData', () => {
    it('应该清除所有数据', () => {
      const task = createTask({ title: '任务', rewardStars: 5 });
      completeTask(task.data.id);

      clearAllData();

      const tasks = getTasks();
      const stats = getStarStats();

      expect(tasks.data).toEqual([]);
      expect(stats.data.totalStars).toBe(0);
      expect(stats.data.logs).toEqual([]);
    });
  });
});
