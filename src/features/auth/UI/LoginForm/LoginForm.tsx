import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import './LoginForm.css';
import type { AppDispatch, RootState } from '../../../../app/store';
import { login } from '../../model/authSlice';

export default function LoginForm() {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error, user } = useSelector((state: RootState) => state.auth);
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // ✅ Исправлено: preventDefault ПЕРЕД dispatch
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); // ← ПЕРВЫМ делом!
    
    dispatch(login({ email, password }));
  };

  // ✅ Редирект после успешного логина
  useEffect(() => {
    if (user) {
      console.log('✅ User logged in, redirecting...', user);
      navigate('/dashboard'); // или '/'
    }
  }, [user, navigate]);

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate>
      <h2 className="login-form__title">Вход в LevelUp</h2>

      <input
        className="login-form__input"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
        autoComplete="username"
        aria-label="Email"
      />

      <input
        className="login-form__input"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Пароль"
        required
        autoComplete="current-password"
        aria-label="Пароль"
      />

      <button
        className="login-form__button"
        type="submit"
        disabled={isLoading}
        aria-busy={isLoading}
      >
        {isLoading ? 'Входим...' : 'Войти'}
      </button>

      {error && (
        <div className="login-form__error" role="alert" aria-live="assertive">
          {error}
        </div>
      )}

      <div className="login-form__footer">
        <Link to="/forgot" className="login-form__link" tabIndex={0}>
          Забыли пароль?
        </Link>
        <span className="login-form__divider" aria-hidden="true">
          ·
        </span>
        <Link to="/register" className="login-form__link" tabIndex={0}>
          Регистрация
        </Link>
      </div>
    </form>
  );
}
