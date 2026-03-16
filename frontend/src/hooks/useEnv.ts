import { useEffect, useState } from "react";
import { env } from "../lib/env";

/**
 * React hook для определения контекста (Word / браузер).
 * Ожидает готовности env, потом возвращает стабильное значение.
 */
export function useEnv() {
  const [isReady, setIsReady] = useState(env.isReady);

  useEffect(() => {
    if (env.isReady) {
      setIsReady(true);
      return;
    }
    env.whenReady().then(() => setIsReady(true));
  }, []);

  return {
    /** Контекст определён */
    isReady,
    /** Запущен внутри Word */
    isOffice: isReady ? env.isOffice : false,
    /** Office host (Word, Excel...) или null */
    host: isReady ? env.host : null,
    /** Office platform (PC, Mac, Web) или null */
    platform: isReady ? env.platform : null,
  };
}
