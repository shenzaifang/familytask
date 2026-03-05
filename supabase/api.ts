/**
 * Supabase API 层
 * 替换 Mock API，使用 Supabase 作为真实后端
 */

import type {
  Task,
  StarLog,
  StarStats,
  CreateTaskRequest,
  ApiResponse,
} from '../types';
import { supabase } from './client';

/**
 * 获取所有任务
 */
export async function getTasks(): Promise<ApiResponse<Task[]>> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return {
        data: [],
        success: true,
      };
    }

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .returns<Task[]>();

    if (error) {
      return {
        data: [],
        success: false,
        error: error.message,
      };
    }

    // 转换日期为 Date 对象
    const tasksWithDates = data.map((task): Task => ({
      ...task,
      created_at: new Date(task.created_at!),
      completed_at: task.completed_at ? new Date(task.completed_at) : undefined,
      createdAt: new Date(task.created_at!),
      completedAt: task.completed_at ? new Date(task.completed_at) : undefined,
      id: task.id,
      title: task.title ?? '',
      rewardStars: task.reward_stars ?? 0,
      completed: task.completed ?? false,
    }));

    return {
      data: tasksWithDates,
      success: true,
    };
  } catch (err) {
    return {
      data: [],
      success: false,
      error: err instanceof Error ? err.message : 'Failed to load tasks',
    };
  }
}

/**
 * 创建任务
 */
export async function createTask(request: CreateTaskRequest): Promise<ApiResponse<Task>> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return {
        data: {} as Task,
        success: false,
        error: 'User not authenticated',
      };
    }

    const { data, error } = await supabase
      .from('tasks')
      .insert({
        user_id: user.id,
        title: request.title,
        reward_stars: request.rewardStars,
        completed: false,
      })
      .select()
      .single<Task>();

    if (error) {
      return {
        data: {} as Task,
        success: false,
        error: error.message,
      };
    }

    const task: Task = {
      id: data.id,
      title: data.title ?? '',
      rewardStars: data.reward_stars ?? 0,
      completed: data.completed ?? false,
      createdAt: new Date(data.created_at!),
      completedAt: data.completed_at ? new Date(data.completed_at) : undefined,
    };

    return {
      data: task,
      success: true,
    };
  } catch (err) {
    return {
      data: {} as Task,
      success: false,
      error: err instanceof Error ? err.message : 'Failed to create task',
    };
  }
}

/**
 * 标记任务完成
 */
export async function completeTask(taskId: string): Promise<ApiResponse<{ task: Task; starLog: StarLog }>> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return {
        data: {} as { task: Task; starLog: StarLog },
        success: false,
        error: 'User not authenticated',
      };
    }

    // 获取任务信息
    const { data: taskData, error: taskError } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', taskId)
      .single();

    if (taskError || !taskData) {
      return {
        data: {} as { task: Task; starLog: StarLog },
        success: false,
        error: taskError?.message || 'Task not found',
      };
    }

    // 检查是否已完成
    if (taskData.completed) {
      return {
        data: {} as { task: Task; starLog: StarLog },
        success: false,
        error: 'Task already completed',
      };
    }

    // 更新任务状态
    const { error: updateError } = await supabase
      .from('tasks')
      .update({
        completed: true,
        completed_at: new Date().toISOString(),
      })
      .eq('id', taskId);

    if (updateError) {
      return {
        data: {} as { task: Task; starLog: StarLog },
        success: false,
        error: updateError.message || 'Failed to complete task',
      };
    }

    // 创建星星日志
    const { data: logData, error: logError } = await supabase
      .from('star_logs')
      .insert({
        user_id: user.id,
        task_id: taskId,
        task_title: taskData.title ?? '',
        stars: taskData.reward_stars ?? 0,
        timestamp: new Date().toISOString(),
      })
      .select()
      .single<StarLog>();

    if (logError || !logData) {
      return {
        data: {} as { task: Task; starLog: StarLog },
        success: false,
        error: logError?.message || 'Failed to create star log',
      };
    }

    // 返回更新后的任务和新日志
    const completedTask: Task = {
      id: taskData.id,
      title: taskData.title ?? '',
      rewardStars: taskData.reward_stars ?? 0,
      completed: true,
      createdAt: new Date(taskData.created_at!),
      completedAt: new Date(),
    };

    const starLog: StarLog = {
      id: logData.id,
      taskId: taskId,
      taskTitle: taskData.title ?? '',
      stars: taskData.reward_stars ?? 0,
      timestamp: new Date(),
    };

    return {
      data: { task: completedTask, starLog },
      success: true,
    };
  } catch (err) {
    return {
      data: {} as { task: Task; starLog: StarLog },
      success: false,
      error: err instanceof Error ? err.message : 'Failed to complete task',
    };
  }
}

/**
 * 获取星星统计
 */
export async function getStarStats(): Promise<ApiResponse<StarStats>> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return {
        data: { totalStars: 0, logs: [] },
        success: true,
      };
    }

    // 查询用户的所有星星日志
    const { data, error } = await supabase
      .from('star_logs')
      .select('*')
      .eq('user_id', user.id)
      .order('timestamp', { ascending: false })
      .returns<StarLog[]>();

    if (error) {
      return {
        data: { totalStars: 0, logs: [] },
        success: false,
        error: error.message,
      };
    }

    // 转换日期并计算总数
    const logsWithDates = data.map((log): StarLog => ({
      ...log,
      timestamp: new Date(log.timestamp!),
      id: log.id,
      taskId: log.task_id,
      taskTitle: log.task_title ?? '',
      stars: log.stars ?? 0,
    }));

    const totalStars = logsWithDates.reduce((sum, log) => sum + log.stars, 0);

    return {
      data: {
        totalStars,
        logs: logsWithDates,
      },
      success: true,
    };
  } catch (err) {
    return {
      data: { totalStars: 0, logs: [] },
      success: false,
      error: err instanceof Error ? err.message : 'Failed to load stats',
    };
  }
}

/**
 * 获取当前用户信息
 */
export async function getCurrentUser() {
  return await supabase.auth.getUser();
}

/**
 * 获取会话信息
 */
export async function getSession() {
  return await supabase.auth.getSession();
}

/**
 * 登出
 */
export async function signOut() {
  await supabase.auth.signOut();
}
