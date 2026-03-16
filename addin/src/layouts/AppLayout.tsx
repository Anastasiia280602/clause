import { useState } from "react";
import { Outlet, NavLink } from "react-router-dom";
import { env } from "../lib/env.js";

interface AppLayoutProps {
  user: { id: string; email: string; name: string | null; avatarUrl: string | null };
  logout: () => void;
}

export function AppLayout({ user, logout }: AppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  // In Office add-in, skip sidebar — use simple layout
  if (env.isOffice) {
    return <Outlet />;
  }

  return (
    <div className="app-layout">
      {/* Mobile hamburger */}
      <button
        type="button"
        className="sidebar__hamburger"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Меню"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {mobileOpen ? (
            <>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </>
          ) : (
            <>
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </>
          )}
        </svg>
      </button>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div className="sidebar__overlay" onClick={() => setMobileOpen(false)} />
      )}

      <aside className={`sidebar ${mobileOpen ? "sidebar--open" : ""}`}>
        <div className="sidebar__top">
          <img src="/logo-full.svg" alt="Clause" className="sidebar__logo" />
          <nav className="sidebar__nav">
            <NavLink
              to="/chat"
              className={({ isActive }) => `sidebar__link ${isActive ? "sidebar__link--active" : ""}`}
              onClick={() => setMobileOpen(false)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
              </svg>
              <span>Чат</span>
            </NavLink>
            <NavLink
              to="/install"
              className={({ isActive }) => `sidebar__link ${isActive ? "sidebar__link--active" : ""}`}
              onClick={() => setMobileOpen(false)}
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
              onClick={() => setMobileOpen(false)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>Аккаунт</span>
            </NavLink>
          </nav>
        </div>

        <div className="sidebar__bottom">
          <div className="sidebar__user">
            <span className="sidebar__user-name">{user.name || user.email}</span>
            <span className="sidebar__user-email">{user.email}</span>
          </div>
          <button type="button" className="sidebar__logout" onClick={logout}>
            Выйти
          </button>
        </div>
      </aside>

      <main className="app-layout__main">
        <Outlet />
      </main>
    </div>
  );
}
