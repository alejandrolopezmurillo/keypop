import type { ReactNode } from "react";

export const AuthCard = ({ welcome, children }: { welcome: string; children: ReactNode }) => (
  <div className="auth">
    <aside><p>{welcome}</p></aside>
    {children}
  </div>
);
