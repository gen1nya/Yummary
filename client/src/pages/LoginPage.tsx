import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { AxiosError } from 'axios';
import type { ApiResponse } from '../types';
import './AuthPages.css';

export function LoginPage() {
  const { t } = useTranslation();
  const { login, isLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError(t('validation.required'));
      return;
    }

    try {
      await login({ email, password });
      // PublicRoute автоматически перенаправит на / после успешного входа
    } catch (err) {
      // Handle AxiosError with response data
      if (err instanceof AxiosError && err.response?.data) {
        const data = err.response.data as ApiResponse;
        const errorCode = data.error?.code || 'UNKNOWN_ERROR';
        const errorMessage = t(`errors.${errorCode}`, {
          defaultValue: data.error?.message || t('errors.UNKNOWN_ERROR')
        });
        setError(errorMessage);
      } else if (err instanceof AxiosError && err.request) {
        // Network error - request was made but no response received
        setError(t('errors.NETWORK_ERROR'));
      } else if (err instanceof Error) {
        // Other errors
        setError(err.message || t('errors.UNKNOWN_ERROR'));
      } else {
        setError(t('errors.UNKNOWN_ERROR'));
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo-icon">🍳</div>
          <h1 className="auth-logo">Yummary</h1>
          <h2 className="auth-title">{t('auth.welcomeBack')}</h2>
          <p className="auth-subtitle">{t('auth.loginSubtitle')}</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="auth-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="email">{t('auth.email')}</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">{t('auth.password')}</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="********"
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="auth-button" disabled={isLoading}>
            {isLoading ? t('common.loading') : t('auth.loginButton')}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            {t('auth.noAccount')}{' '}
            <Link to="/register">{t('auth.register')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
