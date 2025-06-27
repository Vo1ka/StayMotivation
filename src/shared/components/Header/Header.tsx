import React from "react";
import { Link, useLocation } from "react-router-dom";
import { IconTarget, IconLogin } from "@tabler/icons-react";
import { motion } from "framer-motion";
import './Header.css'
const MotionLink = motion(Link);

const Header: React.FC = () => {
  const location = useLocation();

  return (
    <header className="header">
      <div className="header__container">
        <Link to="/" className="header__logo" aria-label="На главную">
          <IconTarget size={32} stroke={1.8} className="header__logo-icon" />
          <span>LevelUp</span>
        </Link>

        <nav className="header__nav" aria-label="Основное меню">
          <Link to="/about" className="header__link">
            О нас
          </Link>
          <Link to="/contacts" className="header__link">
            Контакты
          </Link>
          <Link to="/rules" className="header__link">
            Правила
          </Link>
        </nav>

        <div className="header__auth">
          {location.pathname !== "/login" && (
            <MotionLink
              to="/login"
              className="header__login-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Войти"
            >
              <IconLogin size={18} stroke={2} />
              <span>Войти</span>
            </MotionLink>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;