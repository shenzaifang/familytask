import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import TasksPage from './pages/TasksPage';
import StatsPage from './pages/StatsPage';
import AuthModal from './components/AuthModal';
import UserMenu from './components/UserMenu';
import { api } from './api/index';
import './App.css';

function App(): React.ReactElement {
  const [currentUser, setCurrentUser] = useState<{ id: string; email?: string } | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const { data } = await api.getCurrentUser();
      if (data.user) {
        setCurrentUser({
          id: (data.user as any).id,
          email: (data.user as any).email,
        });
      } else {
        setCurrentUser(null);
      }
    } catch {
      // 静默失败，不显示错误
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = (): void => {
    setCurrentUser(null);
  };

  const handleAuthenticated = (): void => {
    setShowAuthModal(false);
    checkAuth();
  };

  if (isLoading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <>
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthenticated={handleAuthenticated}
      />
      <div className="app-container">
        <header className="app-header">
          <div className="logo">🌟</div>
          <UserMenu currentUser={currentUser} onLogout={handleLogout} />
        </header>

        <main className="app-main">
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<TasksPage />} />
              <Route path="/stats" element={<StatsPage />} />
            </Routes>
          </BrowserRouter>
        </main>
      </div>
    </>
  );
}

export default App;
