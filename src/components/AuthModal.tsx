/**
 * 登录模态框组件
 */

import { useState } from 'react';
import './AuthModal.css';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: () => void;
}

export default function AuthModal({ isOpen, onClose, onAuthenticated }: AuthModalProps): React.ReactElement {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // 模拟登录过程
    setTimeout(() => {
      setLoading(false);
      onAuthenticated();
      onClose();
    }, 1000);
  };

  if (!isOpen) {
    return <></>;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>欢迎使用家庭目标管理</h2>
        <p className="modal-description">请输入邮箱登录</p>

        <form className="auth-form" onSubmit={handleLogin}>
          {error && <p className="error-message">{error}</p>}
          <div className="form-group">
            <input
              type="email"
              placeholder="您的邮箱"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? '登录中...' : '进入应用'}
          </button>
        </form>

        <button type="button" className="close-button" onClick={onClose}>
          取消
        </button>
      </div>
    </div>
  );
}
