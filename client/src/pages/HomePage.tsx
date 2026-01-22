import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import './HomePage.css';

export function HomePage() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="home-page">
      <header className="home-header">
        <h1 className="home-logo">Yummary</h1>
        <div className="home-user">
          <span>{user?.nickname}</span>
          <button onClick={handleLogout} className="logout-button">
            {t('auth.logout')}
          </button>
        </div>
      </header>

      <main className="home-content">
        <div className="welcome-card">
          <h2>Welcome, {user?.nickname}!</h2>
          <p>Your recipe collection is ready to grow.</p>
          <p className="coming-soon">Recipe management coming soon...</p>
        </div>
      </main>
    </div>
  );
}
