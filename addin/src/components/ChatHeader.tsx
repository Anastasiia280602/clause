import { List, Plus, ClockCounterClockwise, CreditCard, SignOut, X, Moon, Sun } from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState } from "react";

interface ChatHeaderProps {
  onNewChat?: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

export function ChatHeader({ onNewChat, theme, onToggleTheme }: ChatHeaderProps) {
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
        {menuOpen ? <X size={20} weight="light" /> : <List size={20} weight="light" />}
      </button>
      <div className="chat-header__center">
        <span className="chat-header__spark">✦</span>
        <span className="chat-header__title">Clause</span>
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
            <Plus size={18} weight="light" />
            <span>Новый чат</span>
          </button>
          <button
            type="button"
            className="chat-header__menu-item"
            onClick={() => {
              onToggleTheme();
            }}
          >
            {theme === "light" ? <Moon size={18} weight="light" /> : <Sun size={18} weight="light" />}
            <span>{theme === "light" ? "Тёмная тема" : "Светлая тема"}</span>
          </button>
          <div className="chat-header__menu-divider" />
          <button type="button" className="chat-header__menu-item chat-header__menu-item--disabled" disabled>
            <ClockCounterClockwise size={18} weight="light" />
            <span>История</span>
            <span className="chat-header__menu-badge">скоро</span>
          </button>
          <button type="button" className="chat-header__menu-item chat-header__menu-item--disabled" disabled>
            <CreditCard size={18} weight="light" />
            <span>Подписка</span>
            <span className="chat-header__menu-badge">скоро</span>
          </button>
          <div className="chat-header__menu-divider" />
          <button type="button" className="chat-header__menu-item chat-header__menu-item--disabled" disabled>
            <SignOut size={18} weight="light" />
            <span>Выйти</span>
            <span className="chat-header__menu-badge">скоро</span>
          </button>
        </div>
      )}
    </header>
  );
}
