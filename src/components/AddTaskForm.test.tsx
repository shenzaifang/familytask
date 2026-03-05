/**
 * AddTaskForm 组件测试
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { AddTaskForm } from './AddTaskForm';

describe('AddTaskForm', () => {
  it('应该渲染表单元素', () => {
    const onSubmit = vi.fn();
    render(<AddTaskForm onSubmit={onSubmit} isSubmitting={false} />);

    expect(screen.getByLabelText('任务名称')).toBeInTheDocument();
    expect(screen.getByLabelText('奖励星星数')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '添加任务' })).toBeInTheDocument();
  });

  it('应该在提交时调用 onSubmit', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<AddTaskForm onSubmit={onSubmit} isSubmitting={false} />);

    const titleInput = screen.getByLabelText('任务名称');
    const starsInput = screen.getByLabelText('奖励星星数');
    const button = screen.getByRole('button', { name: '添加任务' });

    fireEvent.change(titleInput, { target: { value: '测试任务' } });
    fireEvent.change(starsInput, { target: { value: '5' } });
    fireEvent.click(button);

    await expect(onSubmit).toHaveBeenCalledWith({ title: '测试任务', rewardStars: 5 });
  });

  it('应该在提交后清空表单', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<AddTaskForm onSubmit={onSubmit} isSubmitting={false} />);

    const titleInput = screen.getByLabelText('任务名称');
    const starsInput = screen.getByLabelText('奖励星星数');

    fireEvent.change(titleInput, { target: { value: '测试任务' } });
    fireEvent.change(starsInput, { target: { value: '5' } });

    const button = screen.getByRole('button', { name: '添加任务' });
    fireEvent.click(button);

    await act(async () => {
      await Promise.resolve();
    });

    expect(titleInput).toHaveValue('');
    expect(starsInput).toHaveValue(1);
  });

  it('提交时应该禁用空标题', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<AddTaskForm onSubmit={onSubmit} isSubmitting={false} />);

    const button = screen.getByRole('button', { name: '添加任务' });
    expect(button).toBeDisabled();
  });

  it('提交时应该禁用按钮', () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<AddTaskForm onSubmit={onSubmit} isSubmitting={true} />);

    const button = screen.getByRole('button', { name: '添加中...' });
    expect(button).toBeDisabled();
  });
});
