/**
 * 任务项组件
 */

import type { Task } from '../types';

interface TaskItemProps {
  task: Task;
  onComplete: (taskId: string) => Promise<void>;
  isCompleting: boolean;
}

export function TaskItem({ task, onComplete, isCompleting }: TaskItemProps): React.ReactElement {
  const handleComplete = (): void => {
    onComplete(task.id).catch(() => {});
  };

  return (
    <li className="task-item" data-completed={task.completed}>
      <div className="task-content">
        <span className="task-title">{task.title}</span>
        <span className="task-reward">+{task.rewardStars}</span>
      </div>
      {!task.completed && (
        <button
          type="button"
          className="complete-button"
          onClick={handleComplete}
          disabled={isCompleting}
        >
          {isCompleting ? '完成中...' : '完成'}
        </button>
      )}
      {task.completed && (
        <span className="completed-badge">已完成</span>
      )}
    </li>
  );
}
