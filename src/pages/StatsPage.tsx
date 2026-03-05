/**
 * 星星统计页面
 */

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useStars } from '../contexts/useStars';
import { StarSummary } from '../components/StarSummary';
import { StarLogList } from '../components/StarLogList';
import './StatsPage.css';

export default function StatsPage(): React.ReactElement {
  const { totalStars, logs, isLoading, loadStats } = useStars();
  const location = useLocation();

  const isActiveStatsPage = location.pathname === '/stats';

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return (
    <div className="page stats-page">
      <header className="page-header">
        <h1>星星统计</h1>
        <nav className="page-nav">
          <a href="/" className={`nav-link${!isActiveStatsPage ? ' active' : ''}`}>任务</a>
          <a href="/stats" className={`nav-link${isActiveStatsPage ? ' active' : ''}`}>星星</a>
        </nav>
      </header>

      <main className="page-main">
        <section className="star-summary-section">
          <StarSummary totalStars={totalStars} isLoading={isLoading} />
        </section>

        <section className="star-logs-section">
          <h2>获取日志</h2>
          <StarLogList logs={logs} isLoading={isLoading} />
        </section>
      </main>
    </div>
  );
}
