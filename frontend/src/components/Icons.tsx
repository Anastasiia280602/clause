interface IconProps {
  size?: number;
  className?: string;
}

const defaults = { size: 24, className: "" };

function svg(props: IconProps, children: React.ReactNode) {
  const { size = defaults.size, className = defaults.className } = props;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

export function IconMenu(props: IconProps) {
  return svg(
    props,
    <>
      <path d="M4,6.2 C7,5.8 11,6.3 15,5.9 C18,6.1 20,6" />
      <path d="M4,12.1 C8,11.7 12,12.4 16,11.8 C19,12.2 20,12" />
      <path d="M4,17.8 C7,18.2 11,17.7 15,18.1 C18,17.9 20,18" />
    </>
  );
}

export function IconClose(props: IconProps) {
  return svg(
    props,
    <>
      <path d="M5.5,5.2 C8,8.1 11,11.3 13,13 C15.5,15.2 17.8,17.5 18.5,18.8" />
      <path d="M18.2,5.5 C15.8,7.8 13.5,10.2 12,12 C9.8,14.2 7,16.5 5.5,18.5" />
    </>
  );
}

export function IconSend(props: IconProps) {
  return svg(
    props,
    <>
      <path d="M12,19.5 C12.1,16 11.9,12.5 12,9 C12.1,7 12,5.5 12,4.5" />
      <path d="M5.5,11.5 C7.5,9.2 9.5,7.5 12,4.5 C14.2,7 16.5,9.5 18.5,11.5" />
    </>
  );
}

export function IconStop(props: IconProps) {
  return svg(
    props,
    <path d="M7.5,6.8 C9,6.5 11,6.5 13.5,6.5 C15.5,6.5 17,6.8 17.2,7.5 C17.5,9 17.3,11 17.5,13.5 C17.3,15.5 17.2,17 16.5,17.2 C15,17.5 13,17.3 10.5,17.5 C8.5,17.3 7,17.2 6.8,16.5 C6.5,15 6.7,13 6.5,10.5 C6.7,8.5 6.8,7 7.5,6.8Z" />
  );
}

export function IconCopy(props: IconProps) {
  return svg(
    props,
    <>
      <path d="M8.5,4.8 C10,4.5 12,4.5 14.5,4.5 C16,4.6 17,4.7 17.2,5.5 C17.5,7 17.3,9 17.5,11.5 C17.3,13.5 17.2,15 16.5,15.2 C16,15.3 15.5,15.5 15,15.5" />
      <path d="M6.5,8.8 C8,8.5 10,8.5 12.5,8.5 C14,8.6 15,8.7 15.2,9.5 C15.5,11 15.3,13 15.5,15.5 C15.3,17.5 15.2,19 14.5,19.2 C13,19.5 11,19.3 8.5,19.5 C7,19.3 6,19.2 5.8,18.5 C5.5,17 5.7,15 5.5,12.5 C5.7,10.5 5.8,9 6.5,8.8Z" />
    </>
  );
}

export function IconCheck(props: IconProps) {
  return svg(
    props,
    <path d="M4.5,13.5 C6,14.8 8,16.5 9.5,18 C12,14 15,10 19.5,6" />
  );
}

export function IconPlus(props: IconProps) {
  return svg(
    props,
    <>
      <path d="M12,4.5 C11.8,8 12.2,12 12,15.5 C12.1,17.5 11.9,19 12,19.5" />
      <path d="M4.5,12 C8,12.2 12,11.8 15.5,12 C17.5,11.9 19,12.1 19.5,12" />
    </>
  );
}

export function IconMoon(props: IconProps) {
  return svg(
    props,
    <path d="M20,12.5 C19.7,16.5 16.2,20 12,20.3 C7.5,20.3 3.5,16.6 3.5,11.8 C3.5,8 6,4.8 9.5,3.6 C9.8,3.5 10,3.8 9.8,4.1 C8.6,6.1 8.3,8.6 9.3,10.9 C10.5,13.7 13.1,15.4 16.1,15.2 C16.6,15.2 17.1,15.1 17.6,15 C18.6,14.7 19.4,14.3 20.2,13.8 C20.5,13.6 20.7,14 20.5,14.5Z" />
  );
}

export function IconSun(props: IconProps) {
  return svg(
    props,
    <>
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12,3.5 C12.2,2.7 12.1,2 11.9,1.7" />
      <path d="M12,20.5 C11.9,21.2 12.1,21.9 12.1,22.3" />
      <path d="M4.2,4.3 C3.7,3.7 3.2,3.4 2.9,3.3" />
      <path d="M19.8,19.7 C20.2,20.2 20.7,20.6 21,20.7" />
      <path d="M1.8,12 C1.1,11.9 0.5,12.1 0.2,12.1" />
      <path d="M22.2,12 C22.8,12.1 23.4,11.9 23.7,11.9" />
      <path d="M4.2,19.7 C3.6,20.2 3.3,20.7 3.2,21" />
      <path d="M19.8,4.3 C20.3,3.8 20.7,3.3 20.8,3" />
    </>
  );
}

export function IconHistory(props: IconProps) {
  return svg(
    props,
    <>
      <circle cx="12" cy="12" r="8.5" strokeWidth="1.7" />
      <path d="M12,6.5 C12.1,8.5 11.9,10.5 12,12 C13,12.5 14.5,13.2 16,14" />
    </>
  );
}

export function IconCreditCard(props: IconProps) {
  return svg(
    props,
    <>
      <path d="M3.5,6.8 C5,6.5 8,6.5 12,6.5 C16,6.5 19,6.5 20.5,6.8 C21,7 21.2,7.5 21.2,8 C21.3,10 21.2,14 21.2,16 C21.2,16.5 21,17 20.5,17.2 C19,17.5 16,17.5 12,17.5 C8,17.5 5,17.5 3.5,17.2 C3,17 2.8,16.5 2.8,16 C2.7,14 2.8,10 2.8,8 C2.8,7.5 3,7 3.5,6.8Z" />
      <path d="M2.8,10.2 C6,10 10,10.1 14,10 C17,10.1 20,9.9 21.2,10" />
    </>
  );
}

export function IconSignOut(props: IconProps) {
  return svg(
    props,
    <>
      <path d="M14.5,8.5 C14.5,7 14.5,5.5 14.2,4.8 C14,4.3 13.5,4 13,4 C11,4 8,4 6.5,4 C5.8,4 5,4.5 5,5.5 C5,8 5,16 5,18.5 C5,19.5 5.8,20 6.5,20 C8,20 11,20 13,20 C13.5,20 14,19.7 14.2,19.2 C14.5,18.5 14.5,17 14.5,15.5" />
      <path d="M9.5,12 C12,12.1 15,11.9 17.5,12 C18.5,12.1 19.5,12 20,12" />
      <path d="M17,9 C18.5,10.2 19.5,11.2 20,12 C19.5,12.8 18.5,13.8 17,15" />
    </>
  );
}

export function IconChevronDown(props: IconProps) {
  return svg(
    props,
    <path d="M5.5,9 C7.5,11 9.5,12.8 12,15 C14.5,12.8 16.5,11 18.5,9" />
  );
}

export function IconClipboard(props: IconProps) {
  return svg(
    props,
    <>
      <path d="M8.5,3.5 C9,3.2 10,3 12,3 C14,3 15,3.2 15.5,3.5 C15.8,3.8 16,4.2 16,5 C16,5.5 15.8,5.8 15.5,6 C15,6.2 14,6.5 12,6.5 C10,6.5 9,6.2 8.5,6 C8.2,5.8 8,5.5 8,5 C8,4.2 8.2,3.8 8.5,3.5Z" />
      <path d="M8,5 C7,5 6,5.2 5.5,5.5 C5,5.8 4.8,6.5 4.8,7.5 C4.8,10 4.8,16 4.8,18.5 C4.8,19.5 5,20 5.5,20.2 C6,20.5 7.5,20.5 12,20.5 C16.5,20.5 18,20.5 18.5,20.2 C19,20 19.2,19.5 19.2,18.5 C19.2,16 19.2,10 19.2,7.5 C19.2,6.5 19,5.8 18.5,5.5 C18,5.2 17,5 16,5" />
      <path d="M8.5,10.5 C10,10.3 12,10.5 15.5,10.5" />
      <path d="M8.5,13.8 C10,13.5 12,13.8 15.5,13.5" />
      <path d="M8.5,17 C10,17.2 12,16.8 13.5,17" />
    </>
  );
}

export function IconYandex({ size = 24, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M13.5,4.5 C13.3,4.8 13.1,5.2 12.8,6 C12,8.2 11.2,10.5 10.5,12.5 C9.5,15 8.5,17.5 7.8,19.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M13.5,4.5 C13.6,7.5 13.4,11 13.5,14.5 C13.4,16.5 13.6,18.5 13.5,19.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M10.8,11.5 C10.2,10.8 9.5,9.5 9.2,8.5 C8.8,7 9.2,5.5 10.5,4.8 C11.2,4.5 12,4.3 13,4.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconGoogle({ size = 24, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M21.5,12.2 C21.5,11.3 21.4,10.7 21.3,10 L12.2,10 L12.2,13.8 L17.5,13.8 C17.3,15.2 16.2,17 13.8,18.1 C12.8,18.6 11.6,18.9 10.2,18.9"
        stroke="#4285F4"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M10.2,18.9 C8,18.9 6.2,18 4.8,16.5 C4,15.5 3.5,14.2 3.3,12.8"
        stroke="#34A853"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M3.3,12.8 C3.1,11.5 3.3,10.2 3.8,9 C4.5,7.5 5.8,6.2 7.5,5.5"
        stroke="#FBBC05"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M7.5,5.5 C9,4.8 10.5,4.5 12,4.8 C13.8,5 15,5.8 16,6.8 L18.5,4.5"
        stroke="#EA4335"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export function IconMic(props: IconProps) {
  return svg(
    props,
    <>
      <path d="M12,2.5 C10.5,2.5 9.5,3.5 9.5,5 C9.5,7 9.5,9 9.5,11 C9.5,12.5 10.5,13.5 12,13.5 C13.5,13.5 14.5,12.5 14.5,11 C14.5,9 14.5,7 14.5,5 C14.5,3.5 13.5,2.5 12,2.5Z" />
      <path d="M7,10 C7,13 9.2,15.5 12,15.5 C14.8,15.5 17,13 17,10" />
      <path d="M12,15.5 C12,17 12,18.5 12,20" />
      <path d="M9,20 C10,20 11,20 12,20 C13,20 14,20 15,20" />
    </>
  );
}

export function IconMagnifier(props: IconProps) {
  return svg(
    props,
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5,15.5 C17,17 18.5,18.5 20,20" />
    </>
  );
}

export function IconLightbulb(props: IconProps) {
  return svg(
    props,
    <>
      <path d="M9,18 C9,16.5 7.5,15 6.5,13.5 C5.5,12 5,10.5 5,9 C5,5.5 8,2.5 12,2.5 C16,2.5 19,5.5 19,9 C19,10.5 18.5,12 17.5,13.5 C16.5,15 15,16.5 15,18" />
      <path d="M9.5,18 C10,18.2 11,18.3 12,18.3 C13,18.3 14,18.2 14.5,18" />
      <path d="M9.8,20.5 C10.5,20.8 11.2,21 12,21 C12.8,21 13.5,20.8 14.2,20.5" />
      <path d="M10,15 C10.5,14 11,12.5 11,11.5" />
      <path d="M14,15 C13.5,14 13,12.5 13,11.5" />
    </>
  );
}

export function LogoC({ size = 20, className = "" }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
    >
      <path
        d="M4,18 C5,14 7,13.5 10,13 C13,12.5 17,13.5 20,13 C23,12.5 26,13 27,15 C28,17.5 27.5,20 26,22 C24.5,23.5 22,24.5 19,24 C15,24.5 12,23.5 9,24 C6,24.5 4.5,23 4,21 C3.5,19.5 3.5,19 4,18 Z"
        fill="#FFC800"
        opacity="0.55"
      />
      <text
        x="16"
        y="23"
        textAnchor="middle"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="700"
        fontSize="24"
        fill="currentColor"
      >
        C
      </text>
    </svg>
  );
}
