import { Outlet, NavLink } from "react-router-dom";
import { env } from "../lib/env.js";
import { useTheme } from "../hooks/useTheme.js";

interface User {
  id: string;
  name: string;
  email: string;
  image?: string | null;
}

interface AppLayoutProps {
  user?: User | null;
  onLogout?: () => Promise<void>;
}

// Same SVGs as landing theme toggle
const SunIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d="M12 3.5c0.2-0.8 0.1-1.5-0.1-1.8M12 20.5c-0.1 0.7 0.1 1.4 0.1 1.8M4.2 4.3c-0.5-0.6-1-0.9-1.3-1M19.8 19.7c0.4 0.5 0.9 0.9 1.2 1M1.8 12c-0.7-0.1-1.3 0.1-1.6 0.1M22.2 12c0.6 0.1 1.2-0.1 1.5-0.1M4.2 19.7c-0.6 0.5-0.9 1-1 1.3M19.8 4.3c0.5-0.5 0.9-1 1-1.3"/>
    <circle cx="12" cy="12" r="4.5" strokeWidth="1.6"/>
  </svg>
);

const MoonIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d="M20.5 12.5c-0.3 4.2-3.8 7.8-8.2 7.8C7.4 20.3 3.5 16.6 3.5 11.8c0-3.8 2.5-7 6-8.2 0.3-0.1 0.5 0.2 0.3 0.5-1.2 2-1.5 4.5-0.5 6.8 1.2 2.8 3.8 4.5 6.8 4.3 0.5 0 1-0.1 1.5-0.2 1-0.3 1.8-0.7 2.6-1.2 0.3-0.2 0.5 0.2 0.3 0.7z"/>
  </svg>
);

export function AppLayout({ user, onLogout }: AppLayoutProps) {
  const { resolved, cycleTheme } = useTheme();
  const logoSrc = resolved === "dark" ? "/logo-full-dark.svg" : "/logo-full.svg";

  // In Office add-in: минимальный хедер с навигацией (без сайдбара)
  if (env.isOffice) {
    return (
      <div className="addin-layout">
        <header className="addin-header">
          <img src={logoSrc} alt="Clause" className="addin-header__logo" />
          <nav className="addin-header__nav">
            <button type="button" className="addin-header__tab" onClick={cycleTheme} aria-label="Переключить тему">
              {resolved === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>
            <NavLink
              to="/chat"
              className={({ isActive }) => `addin-header__tab ${isActive ? "addin-header__tab--active" : ""}`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
              </svg>
            </NavLink>
            <NavLink
              to="/account"
              className={({ isActive }) => `addin-header__tab ${isActive ? "addin-header__tab--active" : ""}`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </NavLink>
          </nav>
        </header>
        <div className="addin-layout__content">
          <Outlet />
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      {/* Mobile top nav (<=640px) */}
      <div className="mobile-topnav">
        <div className="mobile-topnav__header">
          <NavLink to="/chat"><img src={logoSrc} alt="Clause" className="mobile-topnav__logo" /></NavLink>
        </div>
        <nav className="mobile-topnav__tabs">
          <NavLink
            to="/chat"
            className={({ isActive }) => `mobile-topnav__tab ${isActive ? "mobile-topnav__tab--active" : ""}`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
            <span>Чат</span>
          </NavLink>
          <NavLink
            to="/install"
            className={({ isActive }) => `mobile-topnav__tab ${isActive ? "mobile-topnav__tab--active" : ""}`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>Установка</span>
          </NavLink>
          <NavLink
            to="/account"
            className={({ isActive }) => `mobile-topnav__tab ${isActive ? "mobile-topnav__tab--active" : ""}`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span>Аккаунт</span>
          </NavLink>
        </nav>
      </div>

      {/* Desktop sidebar (>640px) */}
      <aside className="sidebar">
        <div className="sidebar__top">
          <div className="sidebar__logo-row">
            <NavLink to="/chat" className="sidebar__logo-link"><img src={logoSrc} alt="Clause" className="sidebar__logo" /></NavLink>
            <button type="button" className="sidebar__theme-toggle" onClick={cycleTheme} aria-label="Переключить тему">
              {resolved === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
          <nav className="sidebar__nav">
            <NavLink
              to="/chat"
              className={({ isActive }) => `sidebar__link ${isActive ? "sidebar__link--active" : ""}`}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
              </svg>
              <span>Чат</span>
            </NavLink>
            <NavLink
              to="/install"
              className={({ isActive }) => `sidebar__link ${isActive ? "sidebar__link--active" : ""}`}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Установка</span>
            </NavLink>
            <NavLink
              to="/account"
              className={({ isActive }) => `sidebar__link ${isActive ? "sidebar__link--active" : ""}`}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>Аккаунт</span>
            </NavLink>
          </nav>
        </div>
        {user && (
          <div className="sidebar__bottom">
            <div className="sidebar__user">
              <span className="sidebar__user-name">{user.name}</span>
              <span className="sidebar__user-email">{user.email}</span>
            </div>
            <div className="sidebar__actions">
              <button type="button" className="sidebar__logout" onClick={onLogout}>
                Выйти
              </button>
            </div>
          </div>
        )}
      </aside>

      <main className="app-layout__main">
        <Outlet />
      </main>
    </div>
  );
}
