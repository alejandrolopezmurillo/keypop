"use client";
import type { ButtonHTMLAttributes } from "react";
import { useFormStatus } from "react-dom";

/** Submit button that blocks double sends and optionally asks before a destructive action. */
export const Submit = ({ confirm, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { confirm?: string }) => {
  const { pending } = useFormStatus();
  return (
    <button
      {...props}
      aria-busy={pending}
      disabled={pending}
      onClick={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
    />
  );
};
