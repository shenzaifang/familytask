/**
 * 用户菜单组件
 */

import { useState } from 'react';
import './UserMenu.css';

interface UserMenuProps {
  currentUser: { id: string; email?: string } | null;
  onLogout: () => void;
}

export default function UserMenu({ currentUser, onLogout }: UserMenuProps): React.ReactElement | null {
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async (): Promise<void> => {
    // 通知父组件登出
    onLogout();
    setIsOpen(false);
  };

  if (!currentUser) {
    return null;
  }

  return (
    <div className="user-menu">
      <button
        className="user-menu-button"
        onClick={() => setIsOpen(!isOpen)}
      >
        {currentUser?.email ? currentUser.email[0].toUpperCase() : 'U'}
      </button>

      {isOpen && (
        <div className="user-menu-dropdown">
          <div className="user-info">
            <span className="user-email">{currentUser?.email || '未登录'}</span>
          </div>
          <button className="logout-button" onClick={handleLogout}>
            登出
          </button>
        </div>
      )}
    </div>
  );
}
