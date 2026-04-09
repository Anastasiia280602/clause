export function InstallPage() {
  return (
    <div className="page">
      <div className="install-page">
        <h1 className="install-page__heading">Как начать работу</h1>

        <div className="install-page__scenes">
          {/* Scene 1 */}
          <div className="install-page__scene">
            <div className="install-page__scene-text">
              <h3 className="install-page__scene-title">Откройте Word с любым договором</h3>
              <p className="install-page__scene-body">
                Clause работает прямо в Microsoft Word. Откройте любой документ — договор, соглашение, акт — и AI-ассистент будет готов к работе.
              </p>
            </div>
            <div className="install-page__scene-illustration">
              <svg viewBox="0 0 300 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="70" y="30" width="90" height="110" rx="8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                <text x="96" y="95" fontFamily="Georgia, serif" fontSize="42" fontWeight="bold" fill="#2B579A" opacity="0.8">W</text>
                <rect x="140" y="50" width="90" height="120" rx="6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.35"/>
                <path d="M155 72c0.5-0.2 20 0.3 38 0s18-0.2 26 0.1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.2"/>
                <path d="M155 86c1-0.3 16 0.4 30 0.1s14-0.2 22 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.2"/>
                <path d="M155 100c0.5 0.2 18-0.3 32 0.2s16 0.1 20-0.1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.2"/>
                <path d="M155 114c1-0.2 14 0.3 26 0s12-0.2 18 0.1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.2"/>
                <path d="M155 128c0.5-0.3 20 0.5 34 0.1s14 0.2 22-0.1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.2"/>
                <path d="M155 142c1 0.2 12-0.4 24 0.2s10 0.1 16 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.2"/>
                <rect x="153" y="95" width="60" height="12" rx="3" fill="#FE5537" opacity="0.12"/>
                <line x1="153" y1="95" x2="153" y2="107" stroke="#FE5537" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="248" cy="42" r="4" fill="#FFE066" opacity="0.5"/>
                <circle cx="60" cy="145" r="3" fill="#FFE066" opacity="0.4"/>
              </svg>
            </div>
          </div>

          {/* Scene 2 — reversed */}
          <div className="install-page__scene install-page__scene--reverse">
            <div className="install-page__scene-text">
              <h3 className="install-page__scene-title">Установите манифест Clause</h3>
              <p className="install-page__scene-body">
                Скачайте файл манифеста и скопируйте его в папку надстроек Word. Перезапустите Word — Clause появится на панели.
              </p>
            </div>
            <div className="install-page__scene-illustration">
              <svg viewBox="0 0 300 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="30" y="24" width="240" height="152" rx="8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                <line x1="30" y1="48" x2="270" y2="48.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.3"/>
                <circle cx="46" cy="36" r="4" stroke="currentColor" strokeWidth="1.1" opacity="0.3"/>
                <circle cx="58" cy="36" r="4" stroke="currentColor" strokeWidth="1.1" opacity="0.3"/>
                <circle cx="70" cy="36" r="4" stroke="currentColor" strokeWidth="1.1" opacity="0.3"/>
                <rect x="30" y="48" width="240" height="22" fill="currentColor" opacity="0.03"/>
                <text x="42" y="63" fontFamily="Inter, sans-serif" fontSize="8" fill="currentColor" opacity="0.3">Файл</text>
                <text x="72" y="63" fontFamily="Inter, sans-serif" fontSize="8" fill="currentColor" opacity="0.3">Главная</text>
                <rect x="112" y="49" width="52" height="20" rx="3" fill="#FE5537" opacity="0.12"/>
                <text x="118" y="63" fontFamily="Inter, sans-serif" fontSize="8" fill="#FE5537" fontWeight="600" opacity="0.85">Вставка</text>
                <text x="174" y="63" fontFamily="Inter, sans-serif" fontSize="8" fill="currentColor" opacity="0.3">Рисование</text>
                <rect x="30" y="70" width="240" height="32" fill="currentColor" opacity="0.02"/>
                <line x1="30" y1="102" x2="270" y2="102" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" opacity="0.15"/>
                <rect x="178" y="76" width="68" height="20" rx="5" stroke="#FE5537" strokeWidth="1.5" strokeLinecap="round" fill="#FE5537" fillOpacity="0.06"/>
                <text x="188" y="90" fontFamily="Inter, sans-serif" fontSize="8" fill="#FE5537" opacity="0.8">Надстройки</text>
                <path d="M172 86c-8 0-14-2-20-4" stroke="#FE5537" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"/>
                <path d="M154 78l-4 4.5 6 1" stroke="#FE5537" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
                <path d="M48 116c1-0.3 40 0.5 70 0s30-0.2 50 0.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.12"/>
                <path d="M48 130c0.5 0.2 35-0.3 58 0.2s28 0.1 44-0.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.12"/>
                <path d="M48 144c1-0.2 42 0.4 66 0s26-0.3 40 0.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.12"/>
                <path d="M48 158c0.5 0.3 30-0.4 50 0.2s24 0.2 36-0.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.12"/>
                <circle cx="280" cy="180" r="5" fill="#FFE066" opacity="0.4"/>
              </svg>
            </div>
          </div>

          {/* Scene 3 */}
          <div className="install-page__scene">
            <div className="install-page__scene-text">
              <h3 className="install-page__scene-title">Запустите Clause и задайте вопрос</h3>
              <p className="install-page__scene-body">
                AI-ассистент прочитает документ, найдёт риски и ответит на ваши вопросы прямо в боковой панели Word.
              </p>
            </div>
            <div className="install-page__scene-illustration">
              <svg viewBox="0 0 300 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="20" y="16" width="260" height="168" rx="8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                <line x1="20" y1="40" x2="280" y2="40.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.3"/>
                <circle cx="36" cy="28" r="4" stroke="currentColor" strokeWidth="1.1" opacity="0.3"/>
                <circle cx="48" cy="28" r="4" stroke="currentColor" strokeWidth="1.1" opacity="0.3"/>
                <circle cx="60" cy="28" r="4" stroke="currentColor" strokeWidth="1.1" opacity="0.3"/>
                <path d="M36 56c0.5-0.3 40 0.5 65 0s30-0.3 45 0.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.35"/>
                <path d="M36 70c1-0.2 30 0.4 50 0.1s22-0.2 36 0" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.15"/>
                <path d="M36 82c0.5 0.2 28-0.3 46 0.2s20 0.1 34-0.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.15"/>
                <rect x="34" y="90" width="100" height="14" rx="3" fill="#FE5537" opacity="0.12"/>
                <line x1="34" y1="90" x2="34" y2="104" stroke="#FE5537" strokeWidth="2" strokeLinecap="round"/>
                <path d="M36 98c0.8 0.3 26-0.4 42 0.3s22 0.1 38-0.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.25"/>
                <path d="M36 116c1-0.2 32 0.4 52 0.1s24-0.2 38 0" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.15"/>
                <rect x="34" y="124" width="90" height="14" rx="3" fill="#FFE066" opacity="0.18"/>
                <line x1="34" y1="124" x2="34" y2="138" stroke="#FFE066" strokeWidth="2" strokeLinecap="round"/>
                <path d="M36 132c0.5-0.3 24 0.4 40 0s18-0.2 30 0.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.25"/>
                <path d="M36 148c0.5 0.3 30-0.4 48 0.2s22 0.1 36-0.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.15"/>
                <path d="M36 160c1-0.2 26 0.4 44 0s20-0.3 32 0.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.15"/>
                <line x1="185" y1="41" x2="185.5" y2="184" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.18"/>
                <rect x="186" y="41" width="94" height="143" fill="currentColor" opacity="0.02"/>
                <path d="M202 54l2-5 2 5M199 57l5-2-5-2M207 57l-5-2 5-2" stroke="#FE5537" strokeWidth="1.2" strokeLinecap="round"/>
                <path d="M214 55c0.5-0.2 10 0.3 18 0s10-0.2 16 0.1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.45"/>
                <rect x="196" y="68" width="76" height="30" rx="8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" opacity="0.2"/>
                <text x="204" y="80" fontFamily="Georgia, serif" fontSize="7" fill="currentColor" opacity="0.5">Нашёл 2 риска</text>
                <text x="204" y="91" fontFamily="Georgia, serif" fontSize="7" fill="currentColor" opacity="0.5">в этом договоре.</text>
                <rect x="196" y="106" width="76" height="24" rx="6" fill="#FE5537" fillOpacity="0.06" stroke="#FE5537" strokeWidth="0.8" opacity="0.15"/>
                <rect x="200" y="110" width="32" height="10" rx="4" fill="#FE5537" opacity="0.13"/>
                <text x="205" y="118" fontFamily="Inter, sans-serif" fontSize="6" fill="#FE5537" opacity="0.8">Высокий</text>
                <rect x="196" y="136" width="76" height="24" rx="6" fill="#FFE066" fillOpacity="0.08" stroke="#FFE066" strokeWidth="0.8" opacity="0.15"/>
                <rect x="200" y="140" width="32" height="10" rx="4" fill="#FFE066" opacity="0.18"/>
                <text x="205" y="148" fontFamily="Inter, sans-serif" fontSize="6" fill="#B8860B" opacity="0.8">Средний</text>
                <rect x="196" y="166" width="76" height="16" rx="7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.2"/>
                <path d="M136 98c10 0 20-8 30-10s12 2 26 4" stroke="#FE5537" strokeWidth="0.8" strokeLinecap="round" strokeDasharray="4 3" opacity="0.3"/>
                <path d="M126 132c12 0 22 10 32 12s14 0 24-2" stroke="#FFE066" strokeWidth="0.8" strokeLinecap="round" strokeDasharray="4 3" opacity="0.3"/>
              </svg>
            </div>
          </div>
        </div>

        <a
          href="/manifest.prod.xml"
          download="clause-manifest.xml"
          className="install-page__cta"
        >
          Скачать манифест
        </a>

        <div className="install-page__info">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
          <span>
            <strong>Mac:</strong><br />
            1. Откройте Finder, нажмите Cmd+Shift+G<br />
            2. Вставьте путь: ~/Library/Containers/com.microsoft.Word/Data/Documents/wef<br />
            3. Если папки wef нет — создайте её<br />
            4. Скопируйте скачанный файл в эту папку<br />
            5. Перезапустите Word → на панели появится кнопка Clause<br />
            <br />
            <strong>Windows:</strong><br />
            1. Нажмите Win+R, введите: %LOCALAPPDATA%\Microsoft\Office\16.0\Wef\<br />
            2. Если папки Wef нет — создайте её<br />
            3. Скопируйте скачанный файл в эту папку<br />
            4. Перезапустите Word → Главная → Надстройки → Clause
          </span>
        </div>
      </div>
    </div>
  );
}
