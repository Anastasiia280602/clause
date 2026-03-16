/**
 * Модуль определения контекста: Word Add-in или браузер.
 *
 * Единый источник правды для всего приложения.
 * Импортируй { env } from '@/lib/env' и используй:
 *   env.isOffice    — true если запущен внутри Word
 *   env.isReady     — true когда определение завершено
 *   env.whenReady() — Promise который резолвится когда контекст определён
 */

type EnvContext = {
  /** Запущен внутри Word (Office.js host = Word) */
  isOffice: boolean;
  /** Определение контекста завершено */
  isReady: boolean;
  /** Ожидание готовности контекста */
  whenReady: () => Promise<void>;
  /** Office host name (Word, Excel, etc.) или null если браузер */
  host: string | null;
  /** Office platform (PC, Mac, Web) или null */
  platform: string | null;
};

let resolveReady!: () => void;
const readyPromise = new Promise<void>((resolve) => {
  resolveReady = resolve;
});

export const env: EnvContext = {
  isOffice: false,
  isReady: false,
  host: null,
  platform: null,
  whenReady: () => readyPromise,
};

// Office.js определяется через <script> в index.html.
// Office.onReady вызывается когда Office.js инициализирован.
// В браузере (без Word) Office.onReady резолвится с host=null.
// В Word — с host="Word".
if (typeof Office !== "undefined" && Office.onReady) {
  Office.onReady((info) => {
    env.isOffice = info.host !== null;
    env.host = info.host as unknown as string | null;
    env.platform = info.platform as unknown as string | null;
    env.isReady = true;
    resolveReady();
  });
} else {
  // Office.js не загрузился (заблокирован, ошибка сети)
  env.isOffice = false;
  env.isReady = true;
  resolveReady();
}
