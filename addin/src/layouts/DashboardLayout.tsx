import type { ReactNode } from "react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    localStorage.removeItem('clause-is-addin');
    window.location.href = '/login';
  };

  return (
    <div className="dashboard">
      {/* Mobile header */}
      <header className="dashboard__mobile-header">
        <button
          type="button"
          className="dashboard__burger"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Menu"
        >
          <span />
          <span />
          <span />
        </button>
        <img src="/logo-full.svg" alt="Clause" className="dashboard__mobile-logo" />
        <div className="dashboard__mobile-spacer" />
      </header>

      {/* Sidebar */}
      <aside className={`dashboard__sidebar ${sidebarOpen ? "dashboard__sidebar--open" : ""}`}>
        <div className="dashboard__sidebar-header">
          <img src="/logo-full.svg" alt="Clause" className="dashboard__logo" />
        </div>
        <nav className="dashboard__nav">
          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) => `dashboard__nav-link ${isActive ? "dashboard__nav-link--active" : ""}`}
            onClick={() => setSidebarOpen(false)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            <span>Главная</span>
          </NavLink>
          <NavLink
            to="/dashboard/settings"
            className={({ isActive }) => `dashboard__nav-link ${isActive ? "dashboard__nav-link--active" : ""}`}
            onClick={() => setSidebarOpen(false)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
            <span>Настройки</span>
          </NavLink>
          <NavLink
            to="/dashboard/billing"
            className={({ isActive }) => `dashboard__nav-link ${isActive ? "dashboard__nav-link--active" : ""}`}
            onClick={() => setSidebarOpen(false)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
            <span>Оплата</span>
          </NavLink>
        </nav>
        <div className="dashboard__sidebar-footer">
          <button type="button" className="dashboard__logout-btn" onClick={handleLogout}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            <span>Выйти</span>
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div className="dashboard__overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Content */}
      <main className="dashboard__content">
        <div className="dashboard__content-inner">
          {children}
        </div>
      </main>
    </div>
  );
}
