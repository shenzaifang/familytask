/**
 * 添加任务表单组件
 */

import { useState } from 'react';
import type { CreateTaskRequest } from '../types';

interface AddTaskFormProps {
  onSubmit: (request: CreateTaskRequest) => Promise<void>;
  isSubmitting: boolean;
}

export function AddTaskForm({ onSubmit, isSubmitting }: AddTaskFormProps): React.ReactElement {
  const [title, setTitle] = useState('');
  const [rewardStars, setRewardStars] = useState(1);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!title.trim()) return;

    await onSubmit({ title: title.trim(), rewardStars });
    setTitle('');
    setRewardStars(1);
  };

  return (
    <form className="add-task-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="task-title">任务名称</label>
        <input
          id="task-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="输入任务名称..."
          disabled={isSubmitting}
          maxLength={50}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="reward-stars">奖励星星数</label>
        <input
          id="reward-stars"
          type="number"
          min={1}
          max={10}
          value={rewardStars}
          onChange={(e) => setRewardStars(parseInt(e.target.value, 10) || 1)}
          disabled={isSubmitting}
        />
      </div>
      <button type="submit" disabled={isSubmitting || !title.trim()}>
        {isSubmitting ? '添加中...' : '添加任务'}
      </button>
    </form>
  );
}
