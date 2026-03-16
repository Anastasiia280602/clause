interface IconProps {
  size?: number;
}

export function IconScales({ size = 28 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {/* Столб */}
      <path d="M16.2 8.5 Q16 16 15.8 25.5" />
      {/* Основание */}
      <path d="M10.5 25.2 Q13 26 16 25.5 Q19 25.8 21.5 25.3" />
      {/* Перекладина */}
      <path d="M5.5 10.8 Q10 9.5 16 10.2 Q22 9.8 26.5 11" />
      {/* Левая чаша */}
      <path d="M4.5 11 Q5 16.5 8 17.5 Q11 16.2 11.5 11" />
      {/* Правая чаша */}
      <path d="M20.5 11.2 Q21 15.5 24 16.8 Q27 15.2 27.5 11.5" />
    </svg>
  );
}

export function IconDocSearch({ size = 28 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {/* Документ */}
      <path d="M7.5 4.5 Q7.2 4.8 7 5 L7.2 26.5 Q7 27 7.5 27.2 L21.5 27 Q22 27.2 22.2 26.5 L22 8.5" />
      {/* Загиб угла */}
      <path d="M17.5 4.8 L17.2 9 Q17 9.5 17.5 9.5 L22 9.2" />
      <path d="M17.5 4.5 L22 9" />
      {/* Строки текста */}
      <path d="M10.5 14.2 Q13 14 16.5 14.3" />
      <path d="M10.3 17.5 Q14 17.2 18.5 17.8" />
      <path d="M10.5 21 Q13 20.8 15 21.2" />
      {/* Лупа */}
      <path d="M22 19 Q20 17.5 20.5 15.5 Q21 13.5 23 13 Q25 12.8 26 14.5 Q26.8 16.5 25.5 18 Q24 19.5 22 19Z" />
      <path d="M21 19.5 L18.5 22" />
    </svg>
  );
}

export function IconShield({ size = 28 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {/* Щит */}
      <path d="M16 4.5 Q10 6 6 7.5 Q6.5 16 8 20 Q10 24.5 16 28 Q22 24.5 24 20 Q25.5 16 26 7.5 Q22 6 16 4.5Z" />
      {/* Галочка */}
      <path d="M11.5 16 Q13 18.5 14.5 19.5 Q17 14.5 20.5 12" strokeWidth="1.8" />
    </svg>
  );
}

export function IconContract({ size = 28 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {/* Задний лист */}
      <path d="M10.5 3.5 Q10 3.8 9.8 4.2 L10 24.5 Q9.8 25 10.5 25.2 L24.5 25 Q25 25.2 25.2 24.5 L25 4.2 Q25.2 3.5 24.5 3.5Z" opacity="0.4" />
      {/* Передний лист */}
      <path d="M7.5 6.5 Q7.2 6.8 7 7 L7.2 27.5 Q7 28 7.5 28.2 L21.5 28 Q22 28.2 22.2 27.5 L22 7 Q22.2 6.5 21.5 6.5Z" />
      {/* Строки */}
      <path d="M10.5 12.2 Q13 12 17 12.3" />
      <path d="M10.3 15.5 Q14 15.2 18.5 15.8" />
      <path d="M10.5 19 Q13 18.8 16 19.2" />
      {/* Подпись */}
      <path d="M12 23 Q14 21.5 15 23 Q16 24.5 18 22.5" strokeWidth="1.2" />
    </svg>
  );
}
