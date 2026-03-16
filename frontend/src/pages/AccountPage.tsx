import { useCallback, useEffect, useRef, useState } from "react";
import { authClient } from "../lib/auth-client";

const API_BASE = import.meta.env.VITE_API_BASE ?? "";

const FEATURES = [
  "Чат с документом",
  "Проверка реквизитов",
  "Анализ рисков",
  "Приоритетная поддержка",
];

const TIERS = [
  { name: "Бесплатно", files: "1 файл/мес", price: "0", currency: "₽", period: "", included: 2, recommended: false },
  { name: "Старт", files: "3 файла/мес", price: "190", currency: "₽", period: "/мес", included: 2, recommended: false },
  { name: "Про", files: "10 файлов/мес", price: "490", currency: "₽", period: "/мес", included: 3, recommended: true },
  { name: "Бизнес", files: "30 файлов/мес", price: "990", currency: "₽", period: "/мес", included: 4, recommended: false },
];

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
  const [chatCount, setChatCount] = useState<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("bearer_token");
    fetch(`${API_BASE}/api/sessions`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("fetch failed"))))
      .then((data: unknown[]) => setChatCount(data.length))
      .catch(() => setChatCount(null));
  }, []);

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
          <div className="account-page__tiers-grid">
            {TIERS.map((tier, tierIdx) => {
              const isCurrent = tierIdx === 0;
              return (
                <div
                  key={tier.name}
                  className={`account-page__tier-card${tier.recommended ? " account-page__tier-card--recommended" : ""}`}
                  style={isCurrent ? { borderColor: "var(--color-burgundy-900)", borderWidth: 2 } : undefined}
                >
                  {tier.recommended && (
                    <span className="account-page__tier-badge">Популярный</span>
                  )}
                  {isCurrent && (
                    <span className="account-page__badge account-page__badge--green" style={{ position: "absolute", top: 8, right: 8 }}>
                      Активна
                    </span>
                  )}
                  <p className="account-page__tier-name">{tier.name}</p>
                  <p className="account-page__tier-files">{tier.files}</p>
                  <div className="account-page__tier-price">
                    <span className="account-page__tier-price-value">{tier.price}</span>
                    <span className="account-page__tier-price-unit">{tier.currency}{tier.period}</span>
                  </div>
                  <div className="account-page__tier-divider" />
                  <ul className="account-page__tier-features">
                    {FEATURES.map((feature, i) => (
                      <li key={feature} className="account-page__tier-feature">
                        <span className={i < tier.included ? "account-page__tier-check" : "account-page__tier-dash"}>
                          {i < tier.included ? "✓" : "–"}
                        </span>
                        <span style={{ opacity: i < tier.included ? 1 : 0.4 }}>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  {isCurrent ? (
                    <button type="button" className="account-page__tier-btn account-page__tier-btn--current" disabled>
                      Текущий план
                    </button>
                  ) : (
                    <button type="button" className="account-page__tier-btn" disabled>
                      Скоро
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Использование */}
        <div className="account-page__section">
          <h2 className="account-page__section-title">Использование</h2>
          <div className="account-page__stats-grid">
            <div className="account-page__stat-card">
              <span className="account-page__stat-label">Чатов</span>
              <span className="account-page__stat-value">{chatCount !== null ? chatCount : "—"}</span>
            </div>
            <div className="account-page__stat-card">
              <span className="account-page__stat-label">Сообщений</span>
              <span className="account-page__stat-value">—</span>
            </div>
            <div className="account-page__stat-card">
              <span className="account-page__stat-label">Документов проанализировано</span>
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
