export function DashboardBilling() {
  return (
    <div className="dash-billing">
      <div className="dash-billing__header">
        <h1 className="dash-billing__title">Оплата</h1>
        <span className="dash-billing__badge">Скоро</span>
      </div>

      <div className="dash-billing__card">
        <div className="dash-billing__plan">
          <span className="dash-billing__plan-label">Текущий тариф</span>
          <span className="dash-billing__plan-name">Бесплатный</span>
        </div>
        <p className="dash-billing__note">
          Оплата будет доступна в ближайшее время
        </p>
      </div>
    </div>
  );
}
