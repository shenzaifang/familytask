/**
 * 任务列表组件
 */

import { useEffect, useState } from 'react';
import { useTasks } from '../contexts/useTasks';
import { TaskItem } from './TaskItem';
import './TaskList.css';

interface TaskListProps {
  onCompleteTask?: (taskId: string) => Promise<void>;
}

export function TaskList({ onCompleteTask }: TaskListProps): React.ReactElement {
  const { tasks, isLoading, loadTasks } = useTasks();
  const [completingTaskId, setCompletingTaskId] = useState<string | null>(null);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleComplete = async (taskId: string): Promise<void> => {
    setCompletingTaskId(taskId);
    if (onCompleteTask) {
      await onCompleteTask(taskId);
    }
    setCompletingTaskId(null);
  };

  const incompleteTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  return (
    <div className="task-list-container">
      <div className="task-section">
        <h2>待完成</h2>
        {isLoading && tasks.length === 0 ? (
          <p className="loading">加载中...</p>
        ) : incompleteTasks.length === 0 ? (
          <p className="empty-state">暂无待完成任务</p>
        ) : (
          <ul className="task-list">
            {incompleteTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onComplete={handleComplete}
                isCompleting={completingTaskId === task.id}
              />
            ))}
          </ul>
        )}
      </div>

      {completedTasks.length > 0 && (
        <div className="task-section">
          <h2>已完成</h2>
          <ul className="task-list task-list--completed">
            {completedTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onComplete={() => Promise.resolve()}
                isCompleting={false}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
