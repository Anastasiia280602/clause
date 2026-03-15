import type { ReactNode } from "react";

interface AddinLayoutProps {
  children: ReactNode;
}

export function AddinLayout({ children }: AddinLayoutProps) {
  return (
    <div className="addin-layout">
      {children}
    </div>
  );
}
