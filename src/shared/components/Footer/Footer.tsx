import React from "react";
import { Link } from "react-router-dom";
import { IconBrandTelegram, IconBrandDiscord } from "@tabler/icons-react";
import Logo from './../../../assets/Logo.png'


import './Footer.css'
const currentYear = new Date().getFullYear();

const Footer: React.FC = () => (
<footer className="footer">
  <div className="footer__container">
    <div className="footer__main">
      <div className="footer__brand" aria-label="Логотип LevelUp">
        <img src={Logo} alt="LevelUp Logo" loading="lazy" />
      </div>
      <div className="footer__desc">
        Платформа для роста, достижений и игры
        <br /> {/* ← Этот br скроется на мобилках через CSS */}
        <span className="footer__tagline">Вдохновляйся каждый день!</span>
      </div>
      <div className="footer__socials" role="list">
        <a 
          href="https://t.me/levelupLevi" 
          target="_blank" 
          rel="noopener noreferrer" 
          aria-label="Telegram"
          role="listitem"
        >
          <IconBrandTelegram size={24} stroke={1.8} />
        </a>
        <a 
          href="https://discord.gg/yourdiscord" 
          target="_blank" 
          rel="noopener noreferrer" 
          aria-label="Discord"
          role="listitem"
        >
          <IconBrandDiscord size={24} stroke={1.8} />
        </a>
      </div>
    </div>

    <nav className="footer__links" aria-label="Быстрые ссылки">
      <Link to="/about">О проекте</Link>
      <Link to="/rules">Правила</Link>
      <Link to="/privacy">Конфиденциальность</Link>
      <Link to="/contacts">Контакты</Link>
      <Link to="/faq">FAQ</Link>
    </nav>

    <div className="footer__meta">
      <div className="footer__feedback">
        <span>Есть идея?</span>
        <a href="mailto:support@levelup.dev" className="footer__feedback-link">
          Напиши нам!
        </a>
      </div>
      <div className="footer__copy">
        © {currentYear} LevelUp
      </div>
    </div>
  </div>
</footer>

);

export default Footer;