/**
 * 星星摘要组件 - 显示星星总数
 */

import './StarSummary.css';

interface StarSummaryProps {
  totalStars: number;
  isLoading: boolean;
}

export function StarSummary({ totalStars, isLoading }: StarSummaryProps): React.ReactElement {
  return (
    <div className="star-summary">
      <div className="star-icon"></div>
      <div className="star-count">
        {isLoading ? '...' : totalStars}
      </div>
      <div className="star-label">颗星星</div>
    </div>
  );
}
