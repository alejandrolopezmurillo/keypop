"use client";
import { useState } from "react";

export const PasswordField = ({ label, show, hide }: { label: string; show: string; hide: string }) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="field">
      <label htmlFor="password">{label}</label>
      <div className="password">
        <input id="password" type={visible ? "text" : "password"} name="password" autoComplete="current-password" spellCheck={false} required />
        <button type="button" aria-pressed={visible} aria-controls="password" onClick={() => setVisible(!visible)}>{visible ? hide : show}</button>
      </div>
    </div>
  );
};
