interface SettingsPageProps {
  user: { id: string; email: string; name: string | null; avatarUrl: string | null };
  logout: () => void;
}

export function SettingsPage({ user, logout }: SettingsPageProps) {
  return (
    <div className="settings-page">
      <h1 className="settings-page__title">Настройки</h1>
      <div className="settings-page__section">
        <h2 className="settings-page__subtitle">Аккаунт</h2>
        <div className="settings-page__field">
          <span className="settings-page__label">Email</span>
          <span className="settings-page__value">{user.email}</span>
        </div>
        {user.name && (
          <div className="settings-page__field">
            <span className="settings-page__label">Имя</span>
            <span className="settings-page__value">{user.name}</span>
          </div>
        )}
      </div>
      <button type="button" className="settings-page__logout" onClick={logout}>
        Выйти из аккаунта
      </button>
    </div>
  );
}
