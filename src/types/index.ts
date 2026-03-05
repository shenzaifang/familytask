/**
 * 任务数据结构
 */
export interface Task {
  id: string;
  title: string;
  rewardStars: number;
  completed: boolean;
  createdAt: Date;
  completedAt?: Date;
}

/**
 * 星星日志数据结构
 */
export interface StarLog {
  id: string;
  taskId: string;
  taskTitle: string;
  stars: number;
  timestamp: Date;
}

/**
 * 星星统计数据结构
 */
export interface StarStats {
  totalStars: number;
  logs: StarLog[];
}

/**
 * 创建任务请求
 */
export interface CreateTaskRequest {
  title: string;
  rewardStars: number;
}

/**
 * API响应通用结构
 */
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  error?: string;
}
