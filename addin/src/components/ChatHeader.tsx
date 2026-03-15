import { IconMenu, IconClose, IconPlus, IconHistory, IconCreditCard, IconSignOut, IconMoon, IconSun } from "./Icons";
import { useCallback, useEffect, useRef, useState } from "react";

interface ChatHeaderProps {
  onNewChat?: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onLogout?: () => void;
  userName?: string | null;
}

export function ChatHeader({ onNewChat, theme, onToggleTheme, onLogout, userName }: ChatHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const toggleMenu = () => setMenuOpen((v) => !v);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (
      menuRef.current &&
      !menuRef.current.contains(e.target as Node) &&
      btnRef.current &&
      !btnRef.current.contains(e.target as Node)
    ) {
      setMenuOpen(false);
    }
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen, handleClickOutside]);

  return (
    <header className="chat-header">
      <button
        ref={btnRef}
        className="chat-header__menu-btn"
        type="button"
        aria-label="Меню"
        onClick={toggleMenu}
      >
        {menuOpen ? <IconClose size={20} /> : <IconMenu size={20} />}
      </button>
      <div className="chat-header__center">
        <img
          src={theme === "dark" ? "/logo-full-dark.svg" : "/logo-full.svg"}
          alt="Clause"
          className="chat-header__logo"
        />
      </div>
      <div className="chat-header__right-spacer" />
      {menuOpen && (
        <div className="chat-header__menu" ref={menuRef}>
          <button
            type="button"
            className="chat-header__menu-item"
            onClick={() => {
              setMenuOpen(false);
              onNewChat?.();
            }}
          >
            <IconPlus size={18} />
            <span>Новый чат</span>
          </button>
          <button
            type="button"
            className="chat-header__menu-item"
            onClick={() => {
              onToggleTheme();
            }}
          >
            {theme === "light" ? <IconMoon size={18} /> : <IconSun size={18} />}
            <span>{theme === "light" ? "Тёмная тема" : "Светлая тема"}</span>
          </button>
          <div className="chat-header__menu-divider" />
          <button type="button" className="chat-header__menu-item chat-header__menu-item--disabled" disabled>
            <IconHistory size={18} />
            <span>История</span>
            <span className="chat-header__menu-badge">скоро</span>
          </button>
          <button type="button" className="chat-header__menu-item chat-header__menu-item--disabled" disabled>
            <IconCreditCard size={18} />
            <span>Подписка</span>
            <span className="chat-header__menu-badge">скоро</span>
          </button>
          <div className="chat-header__menu-divider" />
          {userName && (
            <div className="chat-header__menu-user">
              {userName}
            </div>
          )}
          <button
            type="button"
            className="chat-header__menu-item"
            onClick={() => {
              setMenuOpen(false);
              onLogout?.();
            }}
          >
            <IconSignOut size={18} />
            <span>Выйти</span>
          </button>
        </div>
      )}
    </header>
  );
}
