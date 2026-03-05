/**
 * 任务管理页面
 */

import { useTasks } from '../contexts/useTasks';
import { useLocation } from 'react-router-dom';
import { AddTaskForm } from '../components/AddTaskForm';
import { TaskList } from '../components/TaskList';
import './TasksPage.css';

export default function TasksPage(): React.ReactElement {
  const { createTask, isLoading, completeTask } = useTasks();
  const location = useLocation();

  const isActiveTaskPage = location.pathname === '/';

  const handleCreateTask = async (request: { title: string; rewardStars: number }): Promise<void> => {
    await createTask(request);
  };

  const handleCompleteTask = async (taskId: string): Promise<void> => {
    await completeTask(taskId);
  };

  return (
    <div className="page tasks-page">
      <header className="page-header">
        <h1>今日任务</h1>
        <nav className="page-nav">
          <a href="/" className={`nav-link${isActiveTaskPage ? ' active' : ''}`}>任务</a>
          <a href="/stats" className={`nav-link${!isActiveTaskPage ? ' active' : ''}`}>星星</a>
        </nav>
      </header>

      <main className="page-main">
        <section className="add-task-section">
          <h2>添加新任务</h2>
          <AddTaskForm onSubmit={handleCreateTask} isSubmitting={isLoading} />
        </section>

        <section className="tasks-section">
          <TaskList onCompleteTask={handleCompleteTask} />
        </section>
      </main>
    </div>
  );
}
