import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { IconLogout, IconLogin, IconX, IconMenu2 } from '@tabler/icons-react';
import './Header.css';
import { useAppSelector } from '../../../app/hooks';
import { logout } from '../../../features/auth/model/authSlice';
import { selectIsWorkspaceMode } from '../../../features/workspace/model/workspaceSlice';
import { WorkspaceSwitcher } from '../../../features/workspace/ui/WorkspaceSwitcher';
import { getFullUrl } from '../../utils/getFullUrl';
import Logo from './../../../assets/Logo.png'

// Навигация для Personal mode
const personalNavLinks = [
  { to: '/dashboard', label: 'Дашборд', icon: '🏠' },
  { to: '/achievements', label: 'Достижения', icon: '🏆' },
  { to: '/friends', label: 'Друзья', icon: '👥' },

];

export const Header = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const [menuOpen, setMenuOpen] = useState(false);
  
  const user = useAppSelector((state) => state.auth.user);
  const isWorkspaceMode = useAppSelector(selectIsWorkspaceMode);

  // В workspace mode не показываем глобальную навигацию
  const navLinks = isWorkspaceMode ? [] : personalNavLinks;

  const handleLogout = () => {
    dispatch(logout());
    setMenuOpen(false);
  };

  return (
    <header className="header">
      <div className="header__container">
        {/* Logo */}
        <Link to="/" className="header__logo" aria-label="На главную">
          <img src={Logo} alt="LevelUp Logo" loading="lazy" />
        </Link>

        {/* 🆕 Workspace Switcher (ТОЛЬКО ОДИН, адаптивный) */}
        {user && <WorkspaceSwitcher />}

        {/* Desktop Navigation */}
        <nav 
          className={`header__nav${menuOpen ? " header__nav--open" : ""}`} 
          aria-label="Основное меню"
          role="navigation"
        >
          {/* Навигация (только в personal mode) */}
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`header__link${location.pathname === link.to ? " active" : ""}`}
              onClick={() => setMenuOpen(false)}
              aria-current={location.pathname === link.to ? "page" : undefined}
            >
              {link.icon}
              <span>{link.label}</span>
            </Link>
          ))}
        </nav>

        {/* Auth Section */}
        <div className="header__auth">
          {user ? (
            <div className="header__profile">
              <Link
                to="/profile"
                className="header__profile-link"
                title={user.name || user.email || "Профиль"}
              >
                <img
                  src={
                    getFullUrl(user.avatarUrl) ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      user.name || user.email || "User"
                    )}&background=12ef93&color=000`
                  }
                  alt={user.name || user.email || "Аватар пользователя"}
                  className="header__avatar"
                  width={32}
                  height={32}
                  loading="lazy"
                />
                <span className="header__profile-name">
                  {user.name || user.email || "User"}
                </span>
              </Link>
              <button
                className="header__logout-btn"
                onClick={handleLogout}
                aria-label="Выйти из аккаунта"
                title="Выйти"
              >
                <IconLogout size={20} />
              </button>
            </div>
          ) : (
            location.pathname !== "/login" && (
              <Link
                to="/login"
                className="header__login-btn"
                aria-label="Войти в аккаунт"
                onClick={() => setMenuOpen(false)}
              >
                <IconLogin size={18} stroke={2} />
                <span>Войти</span>
              </Link>
            )
          )}
        </div>

        {/* Burger Menu Button */}
        <button
          className={`header__burger${menuOpen ? ' open' : ''}`}
          aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen(v => !v)}
        >
          {menuOpen ? (
            <IconX size={30} color="#12ef93" />
          ) : (
            <IconMenu2 size={30} color="#12ef93" />
          )}
        </button>
      </div>

      {/* Overlay для закрытия меню */}
      {menuOpen && (
        <div
          className="header__nav-overlay"
          onClick={() => setMenuOpen(false)}
          role="button"
          aria-label="Закрыть меню"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              setMenuOpen(false);
            }
          }}
        />
      )}
    </header>
  );
};

export default Header;
