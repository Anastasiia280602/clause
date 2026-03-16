import { Outlet, NavLink } from "react-router-dom";
import { env } from "../lib/env.js";

interface AppLayoutProps {
  user: { id: string; email: string; name: string | null; avatarUrl: string | null };
  logout: () => void;
}

export function AppLayout({ user, logout }: AppLayoutProps) {
  // In Office add-in, skip sidebar — AddinChat has its own ChatHeader with menu
  if (env.isOffice) {
    return <Outlet />;
  }

  return (
    <div className="app-layout">
      <aside className="app-layout__sidebar">
        <div className="app-layout__sidebar-top">
          <img src="/logo-full.svg" alt="Clause" className="app-layout__logo" />
          <nav className="app-layout__nav">
            <NavLink to="/chat" className={({ isActive }) => `app-layout__nav-item ${isActive ? "app-layout__nav-item--active" : ""}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
              <span>Чат</span>
            </NavLink>
            <NavLink to="/settings" className={({ isActive }) => `app-layout__nav-item ${isActive ? "app-layout__nav-item--active" : ""}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
              <span>Настройки</span>
            </NavLink>
            <NavLink to="/billing" className={({ isActive }) => `app-layout__nav-item ${isActive ? "app-layout__nav-item--active" : ""}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
              <span>Оплата</span>
            </NavLink>
          </nav>
        </div>
        <div className="app-layout__sidebar-bottom">
          <div className="app-layout__user">
            <span className="app-layout__user-name">{user.name || user.email}</span>
            <span className="app-layout__user-email">{user.email}</span>
          </div>
          <button type="button" className="app-layout__logout" onClick={logout}>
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
