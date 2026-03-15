export function DashboardHome() {
  return (
    <div className="dash-home">
      <h1 className="dash-home__title">Добро пожаловать в Clause</h1>
      <p className="dash-home__subtitle">
        Чтобы начать работу, установите Clause в Microsoft Word
      </p>

      <div className="dash-home__steps">
        <div className="dash-home__step">
          <span className="dash-home__step-num">1</span>
          <span>Откройте Microsoft Word</span>
        </div>
        <div className="dash-home__step">
          <span className="dash-home__step-num">2</span>
          <span>Перейдите в Вставка &rarr; Надстройки &rarr; Мои надстройки</span>
        </div>
        <div className="dash-home__step">
          <span className="dash-home__step-num">3</span>
          <span>Найдите &laquo;Clause&raquo; и нажмите &laquo;Добавить&raquo;</span>
        </div>
      </div>

      <a
        href="https://appsource.microsoft.com"
        target="_blank"
        rel="noopener noreferrer"
        className="dash-home__cta"
      >
        Открыть AppSource
      </a>

      <p className="dash-home__already">
        Уже установили? Откройте Word и запустите Clause из панели надстроек.
      </p>
    </div>
  );
}
