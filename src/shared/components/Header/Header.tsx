import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { IconTarget, IconLogin, IconLogout, IconUser, IconAward, IconUsers, IconUsersGroup } from "@tabler/icons-react";
import { motion } from "framer-motion";
import "./Header.css";
import Logo from './../../../assets/Logo.png'
import { logout } from "../../../features/auth/model/authSlice";
import type { RootState } from "../../../app/store";
import { getFullUrl } from "../../utils/getFullUrl";

const MotionLink = motion(Link);

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);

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

  return (
    <header className="header">
      <div className="header__container">
        <Link to="/" className="header__logo" aria-label="На главную">
          <img src={Logo} alt="Logo" />
        </Link>

        <nav className="header__nav" aria-label="Основное меню">
          {(user ? authNavLinks : guestNavLinks).map(link => (
            <MotionLink
              key={link.to}
              to={link.to}
              className={`header__link${location.pathname === link.to ? " active" : ""}`}
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.97 }}
            >
              {link.icon} <span>{link.label}</span>
            </MotionLink>
          ))}
        </nav>

        <div className="header__auth">
        {user ? (
          <div className="header__profile">
            <MotionLink
              to="/profile"
              className="header__profile-link"
              title={user.name || user.email || "User"}
              whileHover={{ scale: 1.07 }}
            >
              <img
                src={getFullUrl(user.avatarUrl)
                  
                    || "https://ui-avatars.com/api/?name="
                      + encodeURIComponent(user.name || user.email || "User")
                }
                alt={user.name || user.email || "User"}
                className="header__avatar"
                width={32}
                height={32}
                style={{ borderRadius: "50%", marginRight: 8 }}
              />
              <span>
                {user.name || user.email || "User"}
              </span>
            </MotionLink>
            <button className="header__logout-btn" onClick={handleLogout} aria-label="Выйти">
              <IconLogout size={20} />
            </button>
          </div>
        ) : (
          location.pathname !== "/login" && (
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
          )
        )}
      </div>
      </div>
    </header>
  );
};

export default Header;
