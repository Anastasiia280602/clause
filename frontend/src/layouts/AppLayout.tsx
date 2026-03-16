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

const SunIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
);

const MoonIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
  </svg>
);

const MonitorIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
);

const themeLabels = { light: "Светлая тема", dark: "Тёмная тема", system: "Системная тема" } as const;

export function AppLayout({ user, onLogout }: AppLayoutProps) {
  const { mode, resolved, cycleTheme } = useTheme();
  const logoSrc = resolved === "dark" ? "/logo-full-dark.svg" : "/logo-full.svg";

  // In Office add-in, skip sidebar — use simple layout
  if (env.isOffice) {
    return <Outlet />;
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
            <button type="button" className="sidebar__theme-toggle" onClick={cycleTheme} title={themeLabels[mode]}>
              {mode === "light" ? <SunIcon /> : mode === "dark" ? <MoonIcon /> : <MonitorIcon />}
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
