import { useEffect, useState } from "react";

const PHASES = [
  "Изучаю документ",
  "Анализирую условия",
  "Проверяю формулировки",
  "Готовлю ответ",
];

const TOOL_LABELS: Record<string, string> = {
  check_requisites: "Проверяю реквизиты через ЕГРЮЛ",
};

interface ThinkingIndicatorProps {
  toolStatus?: { tool: string; status: string } | null;
}

export function ThinkingIndicator({ toolStatus }: ThinkingIndicatorProps) {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [dots, setDots] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      setPhaseIndex((i) => (i + 1) % PHASES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "" : d + "."));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  let displayText: string;
  const toolLabel = toolStatus ? TOOL_LABELS[toolStatus.tool] : undefined;
  if (toolStatus?.status === "running" && toolLabel) {
    displayText = toolLabel;
  } else if (toolStatus?.status === "done") {
    displayText = "Формулирую ответ";
  } else {
    displayText = PHASES[phaseIndex] ?? "Анализирую";
  }

  return (
    <div className="thinking">
      <span className="thinking__spark thinking__spark--animated">✦</span>
      <span className="thinking__text" key={toolStatus?.status === "running" ? `tool-${toolStatus.tool}` : phaseIndex}>
        {displayText}{dots}
      </span>
    </div>
  );
}
