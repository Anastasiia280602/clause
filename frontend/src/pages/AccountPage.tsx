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

  return (
    <div className="page">
      <div className="account-page">
        <h1 className="account-page__heading">Аккаунт</h1>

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
              <span className="account-page__name">{user.name}</span>
              <span className="account-page__email">{user.email}</span>
            </div>
          </div>
        </div>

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
