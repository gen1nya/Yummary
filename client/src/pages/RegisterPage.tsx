import { useState, type FormEvent, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/auth';
import type { ApiResponse } from '../types';
import './AuthPages.css';

export function RegisterPage() {
  const { t, i18n } = useTranslation();
  const { register, isLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [privacyPolicy, setPrivacyPolicy] = useState(false);
  const [dataProcessing, setDataProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [checkingNickname, setCheckingNickname] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);

  // Async error messages that should not be cleared by local validation
  const emailExistsError = t('errors.EMAIL_EXISTS');
  const nicknameExistsError = t('errors.NICKNAME_EXISTS');

  // Check email availability
  const checkEmailAvailability = async (emailValue: string) => {
    if (!emailValue || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      return;
    }
    setCheckingEmail(true);
    try {
      const response = await authApi.checkEmail(emailValue);
      if (response.success && response.data && !response.data.available) {
        setValidationErrors((prev) => ({ ...prev, email: emailExistsError }));
      }
    } catch {
      // Ignore network errors for availability check
    } finally {
      setCheckingEmail(false);
    }
  };

  // Check nickname availability
  const checkNicknameAvailability = async (nicknameValue: string) => {
    if (!nicknameValue || nicknameValue.length < 2 || nicknameValue.length > 30) {
      return;
    }
    if (!/^[a-zA-Zа-яА-ЯёЁ0-9_-]+$/.test(nicknameValue)) {
      return;
    }
    setCheckingNickname(true);
    try {
      const response = await authApi.checkNickname(nicknameValue);
      if (response.success && response.data && !response.data.available) {
        setValidationErrors((prev) => ({ ...prev, nickname: nicknameExistsError }));
      }
    } catch {
      // Ignore network errors for availability check
    } finally {
      setCheckingNickname(false);
    }
  };

  // Mark field as touched on blur and check availability
  const handleBlur = async (field: string) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));

    // Run local validation first
    const errors = { ...validationErrors };
    let hasLocalError = false;

    if (field === 'email') {
      if (!email) {
        errors.email = t('validation.required');
        hasLocalError = true;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email = t('validation.invalidEmail');
        hasLocalError = true;
      } else if (errors.email !== emailExistsError) {
        // Only delete if not an async error
        delete errors.email;
      }
      setValidationErrors(errors);

      // Check availability if local validation passed
      if (!hasLocalError) {
        await checkEmailAvailability(email);
      }
    } else if (field === 'nickname') {
      if (!nickname) {
        errors.nickname = t('validation.required');
        hasLocalError = true;
      } else if (nickname.length < 2) {
        errors.nickname = t('validation.nicknameMin');
        hasLocalError = true;
      } else if (nickname.length > 30) {
        errors.nickname = t('validation.nicknameMax');
        hasLocalError = true;
      } else if (!/^[a-zA-Zа-яА-ЯёЁ0-9_-]+$/.test(nickname)) {
        errors.nickname = t('validation.nicknameInvalid');
        hasLocalError = true;
      } else if (errors.nickname !== nicknameExistsError) {
        // Only delete if not an async error
        delete errors.nickname;
      }
      setValidationErrors(errors);

      // Check availability if local validation passed
      if (!hasLocalError) {
        await checkNicknameAvailability(nickname);
      }
    } else {
      validateField(field);
    }
  };

  // Validate single field (preserves async errors)
  const validateField = useCallback((field: string, value?: string) => {
    const errors = { ...validationErrors };

    switch (field) {
      case 'email': {
        const emailValue = value ?? email;
        if (!emailValue) {
          errors.email = t('validation.required');
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
          errors.email = t('validation.invalidEmail');
        } else if (errors.email !== emailExistsError) {
          // Only delete if not an async error
          delete errors.email;
        }
        break;
      }
      case 'nickname': {
        const nicknameValue = value ?? nickname;
        if (!nicknameValue) {
          errors.nickname = t('validation.required');
        } else if (nicknameValue.length < 2) {
          errors.nickname = t('validation.nicknameMin');
        } else if (nicknameValue.length > 30) {
          errors.nickname = t('validation.nicknameMax');
        } else if (!/^[a-zA-Zа-яА-ЯёЁ0-9_-]+$/.test(nicknameValue)) {
          errors.nickname = t('validation.nicknameInvalid');
        } else if (errors.nickname !== nicknameExistsError) {
          // Only delete if not an async error
          delete errors.nickname;
        }
        break;
      }
      case 'password': {
        const passwordValue = value ?? password;
        // Only validate if 8+ characters typed
        if (passwordValue.length >= 8) {
          if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(passwordValue)) {
            errors.password = t('validation.passwordRequirements');
          } else {
            delete errors.password;
          }
        } else if (touchedFields.password && passwordValue.length > 0 && passwordValue.length < 8) {
          errors.password = t('validation.passwordMin');
        } else {
          delete errors.password;
        }
        break;
      }
      case 'confirmPassword': {
        const confirmValue = value ?? confirmPassword;
        if (confirmValue && confirmValue !== password) {
          errors.confirmPassword = t('validation.passwordMismatch');
        } else {
          delete errors.confirmPassword;
        }
        break;
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [email, password, confirmPassword, nickname, touchedFields, validationErrors, t, emailExistsError, nicknameExistsError]);

  // Handle password change with live validation after 8 chars
  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (value.length >= 8) {
      validateField('password', value);
    } else if (validationErrors.password && value.length < 8) {
      // Clear requirements error if user is still typing
      const errors = { ...validationErrors };
      if (errors.password === t('validation.passwordRequirements')) {
        delete errors.password;
        setValidationErrors(errors);
      }
    }
    // Also revalidate confirm password
    if (confirmPassword) {
      validateField('confirmPassword');
    }
  };

  // Validate only checkboxes for submit
  const validateConsents = (): boolean => {
    const errors = { ...validationErrors };
    let valid = true;

    if (!privacyPolicy) {
      errors.privacyPolicy = t('consents.required');
      valid = false;
    } else {
      delete errors.privacyPolicy;
    }

    if (!dataProcessing) {
      errors.dataProcessing = t('consents.required');
      valid = false;
    } else {
      delete errors.dataProcessing;
    }

    setValidationErrors(errors);
    return valid;
  };

  // Check all fields are valid
  const isFormValid = (): boolean => {
    // Check required fields are filled and no errors
    if (!email || !password || !nickname || !confirmPassword) return false;
    if (password.length < 8) return false;
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) return false;
    if (password !== confirmPassword) return false;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;
    if (nickname.length < 2 || nickname.length > 30) return false;
    if (!/^[a-zA-Zа-яА-ЯёЁ0-9_-]+$/.test(nickname)) return false;
    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    // Mark all as touched
    setTouchedFields({
      email: true,
      password: true,
      confirmPassword: true,
      nickname: true,
    });

    // Validate all fields first
    validateField('email');
    validateField('password');
    validateField('confirmPassword');
    validateField('nickname');

    // Validate consents on submit
    if (!validateConsents()) {
      return;
    }

    if (!isFormValid()) {
      return;
    }

    // Check for any existing validation errors (including async ones)
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      await register({
        email,
        password,
        nickname,
        language: i18n.language as 'ru' | 'en',
        consents: {
          privacyPolicy,
          dataProcessing,
        },
      });
      // PublicRoute автоматически перенаправит на / после успешной регистрации
    } catch (err: unknown) {
      // Check for axios-like error structure (more robust than instanceof)
      const axiosError = err as { response?: { data?: ApiResponse } };
      if (axiosError?.response?.data?.error) {
        const errorCode = axiosError.response.data.error.code || 'UNKNOWN_ERROR';
        const errorMessage = axiosError.response.data.error.message;
        setError(t(`errors.${errorCode}`, { defaultValue: errorMessage || t('errors.UNKNOWN_ERROR') }));
      } else if (err instanceof Error) {
        setError(err.message || t('errors.UNKNOWN_ERROR'));
      } else {
        setError(t('errors.NETWORK_ERROR'));
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo-icon">🍳</div>
          <h1 className="auth-logo">Yummary</h1>
          <h2 className="auth-title">{t('auth.createAccount')}</h2>
          <p className="auth-subtitle">{t('auth.registerSubtitle')}</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="auth-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="email">{t('auth.email')}</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                // Clear async error when user types
                if (validationErrors.email === emailExistsError) {
                  setValidationErrors((prev) => {
                    const newErrors = { ...prev };
                    delete newErrors.email;
                    return newErrors;
                  });
                }
              }}
              onBlur={() => handleBlur('email')}
              placeholder="your@email.com"
              autoComplete="email"
              className={validationErrors.email && touchedFields.email ? 'error' : ''}
            />
            {validationErrors.email && touchedFields.email && (
              <span className="field-error">{validationErrors.email}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="nickname">{t('auth.nickname')}</label>
            <input
              type="text"
              id="nickname"
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                // Clear async error when user types
                if (validationErrors.nickname === nicknameExistsError) {
                  setValidationErrors((prev) => {
                    const newErrors = { ...prev };
                    delete newErrors.nickname;
                    return newErrors;
                  });
                }
              }}
              onBlur={() => handleBlur('nickname')}
              placeholder="CoolChef123"
              autoComplete="username"
              className={validationErrors.nickname && touchedFields.nickname ? 'error' : ''}
            />
            {validationErrors.nickname && touchedFields.nickname && (
              <span className="field-error">{validationErrors.nickname}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">{t('auth.password')}</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => handlePasswordChange(e.target.value)}
              onBlur={() => handleBlur('password')}
              placeholder="********"
              autoComplete="new-password"
              className={validationErrors.password ? 'error' : ''}
            />
            {validationErrors.password && (
              <span className="field-error">{validationErrors.password}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">{t('auth.confirmPassword')}</label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onBlur={() => handleBlur('confirmPassword')}
              placeholder="********"
              autoComplete="new-password"
              className={validationErrors.confirmPassword && touchedFields.confirmPassword ? 'error' : ''}
            />
            {validationErrors.confirmPassword && touchedFields.confirmPassword && (
              <span className="field-error">{validationErrors.confirmPassword}</span>
            )}
          </div>

          <div className="form-group checkbox-group">
            <label className={`checkbox-label ${validationErrors.privacyPolicy ? 'error' : ''}`}>
              <input
                type="checkbox"
                checked={privacyPolicy}
                onChange={(e) => setPrivacyPolicy(e.target.checked)}
              />
              <span>
                {t('consents.privacyPolicy')}{' '}
                <a href="/privacy" target="_blank" rel="noopener noreferrer">
                  {t('consents.privacyPolicyLink')}
                </a>
              </span>
            </label>
            {validationErrors.privacyPolicy && (
              <span className="field-error">{validationErrors.privacyPolicy}</span>
            )}
          </div>

          <div className="form-group checkbox-group">
            <label className={`checkbox-label ${validationErrors.dataProcessing ? 'error' : ''}`}>
              <input
                type="checkbox"
                checked={dataProcessing}
                onChange={(e) => setDataProcessing(e.target.checked)}
              />
              <span>{t('consents.dataProcessing')}</span>
            </label>
            {validationErrors.dataProcessing && (
              <span className="field-error">{validationErrors.dataProcessing}</span>
            )}
          </div>

          <button type="submit" className="auth-button" disabled={isLoading || checkingEmail || checkingNickname}>
            {isLoading ? t('common.loading') : t('auth.registerButton')}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            {t('auth.hasAccount')}{' '}
            <Link to="/login">{t('auth.login')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
