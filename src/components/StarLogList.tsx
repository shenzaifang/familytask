/**
 * 星星日志列表组件
 */

import type { StarLog } from '../types';
import './StarLogList.css';

interface StarLogListProps {
  logs: StarLog[];
  isLoading: boolean;
}

export function StarLogList({ logs, isLoading }: StarLogListProps): React.ReactElement {
  if (isLoading) {
    return <p className="loading">加载中...</p>;
  }

  if (logs.length === 0) {
    return <p className="empty-state">还没有获得星星</p>;
  }

  return (
    <ul className="star-log-list">
      {logs.map((log) => (
        <li key={log.id} className="star-log-item">
          <div className="log-info">
            <span className="log-task">{log.taskTitle}</span>
            <span className="log-time">
              {new Date(log.timestamp).toLocaleString('zh-CN', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
          <div className="log-stars">+{log.stars}</div>
        </li>
      ))}
    </ul>
  );
}
