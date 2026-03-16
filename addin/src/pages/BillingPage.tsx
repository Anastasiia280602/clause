export function BillingPage() {
  return (
    <div className="billing-page">
      <h1 className="billing-page__title">Оплата</h1>
      <div className="billing-page__card">
        <div className="billing-page__plan">
          <span className="billing-page__plan-name">Бесплатный план</span>
          <span className="billing-page__badge">Скоро</span>
        </div>
        <p className="billing-page__description">
          Платные тарифы появятся в ближайшее время. Сейчас все функции доступны бесплатно.
        </p>
      </div>
    </div>
  );
}
