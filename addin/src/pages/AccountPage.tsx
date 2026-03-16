interface AccountPageProps {
  user: { id: string; email: string; name: string | null; avatarUrl: string | null };
  logout: () => void;
}

function getInitials(name: string | null, email: string): string {
  if (name) {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

export function AccountPage({ user, logout }: AccountPageProps) {
  const initials = getInitials(user.name, user.email);

  return (
    <div className="page">
      <div className="account-page">
        <h1 className="account-page__heading">Аккаунт</h1>

        {/* Profile */}
        <section className="account-page__section">
          <h2 className="account-page__section-title">Профиль</h2>
          <div className="account-page__profile">
            <div className="account-page__avatar">{initials}</div>
            <div className="account-page__profile-info">
              <span className="account-page__name">{user.name || "Без имени"}</span>
              <span className="account-page__email">{user.email}</span>
            </div>
          </div>
        </section>

        {/* Subscription */}
        <section className="account-page__section">
          <h2 className="account-page__section-title">Подписка</h2>
          <div className="account-page__card">
            <div className="account-page__plan-row">
              <span className="account-page__plan-name">Бесплатный</span>
              <span className="account-page__badge">Текущий</span>
            </div>
            <p className="account-page__plan-limit">1 документ / месяц</p>
            <button type="button" className="account-page__upgrade" disabled>
              Улучшить тариф
              <span className="account-page__coming-soon">скоро</span>
            </button>
          </div>
        </section>

        {/* Stats */}
        <section className="account-page__section">
          <h2 className="account-page__section-title">Статистика</h2>
          <div className="account-page__stats">
            <div className="account-page__stat">
              <span className="account-page__stat-label">Документов проверено</span>
              <span className="account-page__stat-value">0</span>
            </div>
            <div className="account-page__stat">
              <span className="account-page__stat-label">Осталось в этом месяце</span>
              <span className="account-page__stat-value">1</span>
            </div>
          </div>
        </section>

        {/* Logout */}
        <button type="button" className="account-page__logout" onClick={logout}>
          Выйти из аккаунта
        </button>
      </div>
    </div>
  );
}
