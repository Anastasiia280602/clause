import { useEffect, useState } from "react";

interface ToastProps {
  message: string;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onDismiss, 200);
    }, 2000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className={`toast ${visible ? "toast--visible" : "toast--hidden"}`}>
      {message}
    </div>
  );
}
