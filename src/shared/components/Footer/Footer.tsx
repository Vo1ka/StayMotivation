import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="footer__container">
        {/* Левая колонка: лого и кратко о проекте */}
        <div className="footer__main">
          <div className="footer__brand">🎯 Motivate</div>
          <div className="footer__desc">
            Платформа для роста, достижений и игры<br />
            <span className="footer__tagline">Вдохновляйся каждый день!</span>
          </div>
          <div className="footer__socials">
            <a href="https://t.me/motivate_app" target="_blank" rel="noopener noreferrer">Telegram</a>
            <a href="https://discord.gg/your-invite" target="_blank" rel="noopener noreferrer">Discord</a>
            {/* <a href="#"><img src="/insta.svg" alt="Instagram"/></a> иконки если нужнo */}
          </div>
        </div>

        {/* Средняя колонка: быстрые ссылки */}
        <nav className="footer__links">
          <Link to="/about">О проекте</Link>
          <Link to="/rules">Правила</Link>
          <Link to="/privacy">Конфиденциальность</Link>
          <Link to="/contacts">Контакты</Link>
          <Link to="/faq">FAQ</Link>
        </nav>

        {/* Правая колонка: обратная связь или CTA */}
        <div className="footer__meta">
          <div className="footer__feedback">
            <span>Есть идея? </span>
            <a href="mailto:support@motivate.dev" className="footer__feedback-link">Напиши нам!</a>
          </div>
          <div className="footer__copy">© {year} Motivate</div>
        </div>
      </div>
    </footer>

  );
}
