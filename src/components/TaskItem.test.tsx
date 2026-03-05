/**
 * TaskItem 组件测试
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TaskItem } from './TaskItem';
import type { Task } from '../types';

describe('TaskItem', () => {
  const mockTask: Task = {
    id: 'test-id',
    title: '测试任务',
    rewardStars: 5,
    completed: false,
    createdAt: new Date(),
  };

  it('应该渲染任务信息', () => {
    const onComplete = vi.fn();
    render(<TaskItem task={mockTask} onComplete={onComplete} isCompleting={false} />);

    expect(screen.getByText('测试任务')).toBeInTheDocument();
    expect(screen.getByText('+5')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '完成' })).toBeInTheDocument();
  });

  it('应该显示已完成状态', () => {
    const completedTask: Task = { ...mockTask, completed: true };
    const onComplete = vi.fn();
    render(<TaskItem task={completedTask} onComplete={onComplete} isCompleting={false} />);

    expect(screen.getByText('已完成')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '完成' })).not.toBeInTheDocument();
  });

  it('点击完成按钮应该调用 onComplete', () => {
    const onComplete = vi.fn().mockResolvedValue(undefined);
    render(<TaskItem task={mockTask} onComplete={onComplete} isCompleting={false} />);

    const button = screen.getByRole('button', { name: '完成' });
    button.click();

    expect(onComplete).toHaveBeenCalledWith('test-id');
  });

  it('应该在提交时禁用按钮', () => {
    const onComplete = vi.fn().mockResolvedValue(undefined);
    render(<TaskItem task={mockTask} onComplete={onComplete} isCompleting={true} />);

    const button = screen.getByRole('button', { name: '完成中...' });
    expect(button).toBeDisabled();
  });
});
