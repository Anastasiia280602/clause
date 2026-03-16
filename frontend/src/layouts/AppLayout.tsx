import { Outlet, NavLink } from "react-router-dom";
import { env } from "../lib/env.js";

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

export function AppLayout({ user, onLogout }: AppLayoutProps) {
  // In Office add-in, skip sidebar — use simple layout
  if (env.isOffice) {
    return <Outlet />;
  }

  return (
    <div className="app-layout">
      {/* Mobile top nav (<=640px) */}
      <div className="mobile-topnav">
        <div className="mobile-topnav__header">
          <img src="/logo-full.svg" alt="Clause" className="mobile-topnav__logo" />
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
          <img src="/logo-full.svg" alt="Clause" className="sidebar__logo" />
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
            <button type="button" className="sidebar__logout" onClick={onLogout}>
              Выйти
            </button>
          </div>
        )}
      </aside>

      <main className="app-layout__main">
        <Outlet />
      </main>
    </div>
  );
}
