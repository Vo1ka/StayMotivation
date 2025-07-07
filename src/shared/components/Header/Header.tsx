import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { IconTarget, IconLogin, IconLogout, IconUser, IconAward, IconUsers, IconUsersGroup } from "@tabler/icons-react";
import { motion } from "framer-motion";
import "./Header.css";
import Logo from './../../../assets/Logo.png'
import { logout } from "../../../features/auth/model/authSlice";
import type { RootState } from "../../../app/store";
import { getFullUrl } from "../../utils/getFullUrl";
import { IconMenu2 } from "@tabler/icons-react";

const MotionLink = motion(Link);

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const [menuOpen, setMenuOpen] = useState<boolean>(false)
  // Ссылки для навигации (по MVP)
  const authNavLinks = [
    { to: "/dashboard", label: "Дашборд", icon: <IconTarget size={18} /> },
    { to: "/friends", label: "Друзья", icon: <IconUsers size={18} /> },
    { to: "/achievements", label: "Достижения", icon: <IconAward size={18} /> },
    { to: "/profile", label: "Профиль", icon: <IconUser size={18} /> },
    { to: "/groups", label: "Группы", icon: <IconUsersGroup size={18} /> }
  ];

  const guestNavLinks = [
    { to: "/", label: "Главная", icon: <IconTarget size={18} /> },
    { to: "/about", label: "О нас", icon: null },
    { to: "/rules", label: "Правила", icon: null },
    
    // Можно добавить регистрацию, если реализуешь flow
  ];

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const handleNavClick = () => setMenuOpen(false)
  const navLinks = user ? authNavLinks : guestNavLinks
  return (
    <header className="header">
      <div className="header__container">
        <Link to="/" className="header__logo" aria-label="На главную">
          <img src={Logo} alt="Logo" />
        </Link>
        {/* Бургер-кнопка для мобильных */}
        <button
          className={`header__burger${menuOpen ? ' open' : ''}`}
          aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(v => !v)}
        >
          <IconMenu2 size={30} color="#12ef93"/>
        </button>
        {/* Основное меню (desktop + mobile) */}
        <nav className={`header__nav${menuOpen ? " header__nav--open" : ""}`} aria-label="Основное меню">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`header__link${location.pathname === link.to ? " active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              {link.icon} <span>{link.label}</span>
            </Link>
          ))}
        </nav>
        <div className="header__auth">
          {user ? (
            <div className="header__profile">
              <Link
                to="/profile"
                className="header__profile-link"
                title={user.name || user.email || "User"}
              >
                <img
                  src={
                    getFullUrl(user.avatarUrl)
                    || "https://ui-avatars.com/api/?name=" + encodeURIComponent(user.name || user.email || "User")
                  }
                  alt={user.name || user.email || "User"}
                  className="header__avatar"
                  width={32}
                  height={32}
                  style={{ borderRadius: "50%", marginRight: 8 }}
                />
                <span className="header__profile-name">{user.name || user.email || "User"}</span>
              </Link>
              <button className="header__logout-btn" onClick={handleLogout} aria-label="Выйти">
                <IconLogout size={20} />
              </button>
            </div>
          ) : (
            location.pathname !== "/login" && (
              <Link
                to="/login"
                className="header__login-btn"
                aria-label="Войти"
                onClick={() => setMenuOpen(false)}
              >
                <IconLogin size={18} stroke={2} />
                <span>Войти</span>
              </Link>
            )
          )}
        </div>
      </div>
      {/* Overlay для меню на мобильном */}
      {menuOpen && <div className="header__nav-overlay" onClick={() => setMenuOpen(false)} />}
    </header>
  );
};

export default Header;
