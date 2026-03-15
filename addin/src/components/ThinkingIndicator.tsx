import { useEffect, useState } from "react";

const PHASES = [
  "Читаю документ",
  "Анализирую",
  "Ищу информацию",
  "Формулирую ответ",
];

export function ThinkingIndicator() {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [dots, setDots] = useState("");

  // Cycle through phases every 2.5s
  useEffect(() => {
    const interval = setInterval(() => {
      setPhaseIndex((i) => (i + 1) % PHASES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  // Animate dots: . → .. → ... → (reset)
  useEffect(() => {
    const interval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "" : d + "."));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="thinking">
      <div className="thinking__spark-container">
        <span className="thinking__spark thinking__spark--animated">✦</span>
      </div>
      <span className="thinking__text" key={phaseIndex}>
        {PHASES[phaseIndex]}{dots}
      </span>
    </div>
  );
}
