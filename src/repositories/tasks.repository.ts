/**
 * 任务数据仓库
 * 使用 Repository 模式封装数据访问逻辑
 */

import { supabase } from '../lib/supabase';
import type {
  Task,
  StarLog,
  StarStats,
  CreateTaskRequest,
  ApiResponse,
} from '../types';

/**
 * 任务数据库表接口
 */
interface TaskRecord {
  id: string;
  title: string;
  reward_stars: number;
  completed: boolean;
  created_at: string;
  completed_at: string | null;
}

/**
 * 星星日志数据库表接口
 */
interface StarLogRecord {
  id: string;
  task_id: string;
  task_title: string;
  stars: number;
  timestamp: string;
}

/**
 * 转换数据库记录到应用模型
 */
function toTaskModel(record: TaskRecord): Task {
  return {
    id: record.id,
    title: record.title,
    rewardStars: record.reward_stars,
    completed: record.completed,
    createdAt: new Date(record.created_at),
    completedAt: record.completed_at ? new Date(record.completed_at) : undefined,
  };
}

/**
 * 转换数据库记录到星星日志模型
 */
function toStarLogModel(record: StarLogRecord): StarLog {
  return {
    id: record.id,
    taskId: record.task_id,
    taskTitle: record.task_title,
    stars: record.stars,
    timestamp: new Date(record.timestamp),
  };
}

/**
 * 获取所有任务
 */
export async function findAllTasks(): Promise<ApiResponse<Task[]>> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return {
      data: [],
      success: false,
      error: error.message,
    };
  }

  return {
    data: data.map(toTaskModel),
    success: true,
  };
}

/**
 * 创建任务
 */
export async function createTask(
  request: CreateTaskRequest
): Promise<ApiResponse<Task>> {
  const newTask: Omit<TaskRecord, 'id' | 'created_at' | 'completed_at'> = {
    title: request.title,
    reward_stars: request.rewardStars,
    completed: false,
  };

  const { data, error } = await supabase
    .from('tasks')
    .insert(newTask)
    .select()
    .single();

  if (error) {
    return {
      data: {} as Task,
      success: false,
      error: error.message,
    };
  }

  return {
    data: toTaskModel(data),
    success: true,
  };
}

/**
 * 标记任务完成
 */
export async function completeTask(
  taskId: string
): Promise<ApiResponse<{ task: Task; starLog: StarLog }>> {
  // 开始事务
  const { data: taskData, error: taskError } = await supabase
    .from('tasks')
    .select('*')
    .eq('id', taskId)
    .single();

  if (taskError) {
    return {
      data: {} as { task: Task; starLog: StarLog },
      success: false,
      error: 'Task not found',
    };
  }

  if (taskData.completed) {
    return {
      data: {} as { task: Task; starLog: StarLog },
      success: false,
      error: 'Task already completed',
    };
  }

  // 更新任务状态
  const { data: updatedTask, error: updateError } = await supabase
    .from('tasks')
    .update({ completed: true, completed_at: new Date().toISOString() })
    .eq('id', taskId)
    .select()
    .single();

  if (updateError) {
    return {
      data: {} as { task: Task; starLog: StarLog },
      success: false,
      error: updateError.message,
    };
  }

  // 创建星星日志
  const { data: starLogData, error: logError } = await supabase
    .from('star_logs')
    .insert({
      task_id: taskId,
      task_title: taskData.title,
      stars: taskData.reward_stars,
    })
    .select()
    .single();

  if (logError) {
    return {
      data: {} as { task: Task; starLog: StarLog },
      success: false,
      error: logError.message,
    };
  }

  return {
    data: {
      task: toTaskModel(updatedTask),
      starLog: toStarLogModel(starLogData),
    },
    success: true,
  };
}

/**
 * 获取星星统计
 */
export async function getStarStats(): Promise<ApiResponse<StarStats>> {
  // 获取所有星星日志
  const { data, error } = await supabase
    .from('star_logs')
    .select('*')
    .order('timestamp', { ascending: false });

  if (error) {
    return {
      data: { totalStars: 0, logs: [] },
      success: false,
      error: error.message,
    };
  }

  const totalStars = data.reduce((sum: number, log: StarLogRecord) => sum + log.stars, 0);

  return {
    data: {
      totalStars,
      logs: data.map(toStarLogModel),
    },
    success: true,
  };
}
