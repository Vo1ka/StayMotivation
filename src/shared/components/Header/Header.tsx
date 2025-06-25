import { Link } from "react-router-dom";
export default function Header() {
  return (
    <header className="header">
      <Link to="/" className="header__logo">🎯 Motivate</Link>
      <nav className="header__nav">
        <Link to="/about">О проекте</Link>
        <Link to="/faq">FAQ</Link>
        <Link to="/contacts">Контакты</Link>
        <Link to="/rules">Правила</Link>
        {/* аватар или "вход" */}
      </nav>
    </header>
  );
}