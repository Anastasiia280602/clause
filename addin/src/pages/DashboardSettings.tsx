import { useAuth } from "../hooks/useAuth";

export function DashboardSettings() {
  const { user, logout } = useAuth();

  return (
    <div className="dash-settings">
      <h1 className="dash-settings__title">Настройки</h1>

      <div className="dash-settings__card">
        <div className="dash-settings__row">
          <span className="dash-settings__label">Email</span>
          <span className="dash-settings__value">{user?.email ?? "..."}</span>
        </div>
      </div>

      <button type="button" className="dash-settings__logout" onClick={async () => {
        await logout();
        window.location.href = '/login';
      }}>
        Выйти
      </button>
    </div>
  );
}
