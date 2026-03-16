import { useEffect, useState } from "react";

interface SuggestedPromptsProps {
  suggestions: string[];
  onSelect: (text: string) => void;
}

export function SuggestedPrompts({ suggestions, onSelect }: SuggestedPromptsProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (suggestions.length > 0) {
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
    }
  }, [suggestions]);

  if (suggestions.length === 0) return null;

  return (
    <div className={`suggested-prompts ${visible ? "suggested-prompts--visible" : ""}`}>
      {suggestions.map((text) => (
        <button
          key={text}
          type="button"
          className="suggested-prompts__chip"
          onClick={() => onSelect(text)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
