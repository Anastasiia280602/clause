import { useCallback, useEffect, useRef, useState } from "react";
import { authClient } from "../lib/auth-client";

interface User {
  id: string;
  name: string;
  email: string;
  image?: string | null;
}

interface AccountPageProps {
  user?: User | null;
  onLogout?: () => Promise<void>;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function EditableName({
  name,
  onSave,
}: {
  name: string;
  onSave: (newName: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setValue(name);
  }, [name]);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const save = useCallback(async () => {
    const trimmed = value.trim();
    if (!trimmed || trimmed === name) {
      setEditing(false);
      setValue(name);
      return;
    }
    setSaving(true);
    try {
      await onSave(trimmed);
      setEditing(false);
    } catch {
      setValue(name);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }, [value, name, onSave]);

  const cancel = useCallback(() => {
    setValue(name);
    setEditing(false);
  }, [name]);

  if (editing) {
    return (
      <input
        ref={inputRef}
        className="account-page__name-input"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") void save();
          if (e.key === "Escape") cancel();
        }}
        onBlur={() => void save()}
        disabled={saving}
        style={saving ? { opacity: 0.5 } : undefined}
      />
    );
  }

  return (
    <button
      type="button"
      className="account-page__name account-page__name--editable"
      onClick={() => setEditing(true)}
      title="Нажмите, чтобы изменить имя"
    >
      {name}
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="account-page__edit-icon"
      >
        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
        <path d="m15 5 4 4" />
      </svg>
    </button>
  );
}

export function AccountPage({ user, onLogout }: AccountPageProps) {
  if (!user) {
    return (
      <div className="page">
        <div className="account-page">
          <h1 className="account-page__heading">Аккаунт</h1>
          <p>Загрузка...</p>
        </div>
      </div>
    );
  }

  const handleSaveName = async (newName: string) => {
    await authClient.updateUser({ name: newName });
  };

  return (
    <div className="page">
      <div className="account-page">
        <h1 className="account-page__heading">Аккаунт</h1>

        {/* Профиль */}
        <div className="account-page__section">
          <h2 className="account-page__section-title">Профиль</h2>
          <div className="account-page__profile">
            {user.image ? (
              <img
                src={user.image}
                alt={user.name}
                className="account-page__avatar"
                style={{ objectFit: "cover" }}
              />
            ) : (
              <div className="account-page__avatar">
                {getInitials(user.name)}
              </div>
            )}
            <div className="account-page__profile-info">
              <EditableName name={user.name} onSave={handleSaveName} />
              <span className="account-page__email">{user.email}</span>
            </div>
          </div>
        </div>

        {/* Подписка */}
        <div className="account-page__section">
          <h2 className="account-page__section-title">Подписка</h2>
          <div className="account-page__card">
            <div className="account-page__plan-row">
              <span className="account-page__plan-name">Бесплатный план</span>
              <span className="account-page__badge account-page__badge--green">
                Активна
              </span>
            </div>
          </div>
          <p className="account-page__coming-soon">
            Расширенные тарифы — скоро
          </p>
        </div>

        {/* Использование */}
        <div className="account-page__section">
          <h2 className="account-page__section-title">Использование</h2>
          <div className="account-page__stats-grid">
            <div className="account-page__stat-card">
              <span className="account-page__stat-label">Чатов</span>
              <span className="account-page__stat-value">—</span>
            </div>
            <div className="account-page__stat-card">
              <span className="account-page__stat-label">Сообщений</span>
              <span className="account-page__stat-value">—</span>
            </div>
            <div className="account-page__stat-card">
              <span className="account-page__stat-label">Проверок реквизитов</span>
              <span className="account-page__stat-value">—</span>
            </div>
          </div>
          <p className="account-page__coming-soon">
            Детальная статистика — скоро
          </p>
        </div>

        {/* Действия */}
        <div className="account-page__section">
          <button
            type="button"
            className="account-page__logout"
            onClick={onLogout}
          >
            Выйти из аккаунта
          </button>
        </div>
      </div>
    </div>
  );
}
