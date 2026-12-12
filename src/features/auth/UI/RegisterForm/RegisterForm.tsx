import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import './RegisterForm.css';
import type { AppDispatch, RootState } from '../../../../app/store';
import { register } from '../../model/authSlice';

export default function RegisterForm() {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');

  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError("Введи имя");
      return;
    }
    if (password.length < 6) {
      setFormError("Пароль должен быть не короче 6 символов");
      return;
    }
    if (password !== repeat) {
      setFormError("Пароли не совпадают");
      return;
    }

    dispatch(register({ email: email.trim(), password, name: name.trim() }));
  };

  const user = useSelector((state: RootState) => state.auth.user);
  const navigate = useNavigate();
  useEffect(() => {
    if (user) {
      navigate('/'); // или Dashboard
    }
  }, [user, navigate]);

  return (
     <form className="register-form" onSubmit={handleSubmit}>
        <h2 className="register-form__title">Регистрация в StayMotivation</h2>

        <input
        className="register-form__input"
        type="text"
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="Имя"
        required
        autoComplete="name"
        aria-label="Имя"
        />

        <input
        className="register-form__input"
        type="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        placeholder="Email"
        required
        autoComplete="username"
        aria-label="Email"
        />

        <input
        className="register-form__input"
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        placeholder="Пароль"
        required
        autoComplete="new-password"
        minLength={6}
        aria-label="Пароль"
        />

        <input
        className="register-form__input"
        type="password"
        value={repeat}
        onChange={e => setRepeat(e.target.value)}
        placeholder="Повторите пароль"
        required
        autoComplete="new-password"
        aria-label="Повторите пароль"
        />

        <button className="register-form__button" type="submit" disabled={isLoading} aria-busy={isLoading}>
        {isLoading ? 'Создаём...' : 'Зарегистрироваться'}
        </button>

        {(formError || error) && (
        <div className="register-form__error" role="alert" aria-live="assertive">
            {formError || error}
        </div>
        )}

        <div className="register-form__footer">
        Уже есть аккаунт?{' '}
        <Link to={"/login"} className="register-form__link" tabIndex={0}>Войти</Link>
        </div>
    </form>
    );

}
