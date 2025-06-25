import { Link, useLocation } from "react-router-dom";
import "./Header.css";

export default function Header() {
  const location = useLocation();
  // Можно будет подключить auth
  // const isAuth = useSelector(...);

  return (
    <header className="header">
      <div className="header__container">
        <Link to="/" className="header__logo">🎯 Motivate</Link>
        <nav className="header__nav">
          <Link to="/about" className="header__link">О нас</Link>
          <Link to="/contacts" className="header__link">Контакты</Link>
          <Link to="/rules" className="header__link">Правила</Link>
        </nav>
        <div className="header__auth">
          {/* Пока просто кнопка, потом будет логика авторизации */}
          {location.pathname === "/login"
            ? null
            : <Link to="/login" className="header__login-btn">Войти</Link>
          }
        </div>
      </div>
    </header>
  );
}
