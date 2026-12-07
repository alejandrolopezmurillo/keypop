"use client";
import { MAX_PHOTO_BYTES } from "../lib/limits.ts";

/** Checks the size in the browser, so an oversized file never reaches the server's body limit. */
export const PhotoInput = ({ label, error, required }: { label: string; error: string; required?: boolean }) => (
  <label>
    {label}
    <input
      type="file"
      name="photo"
      accept="image/jpeg,image/png,image/webp"
      required={required}
      onChange={(event) => event.target.setCustomValidity((event.target.files?.[0]?.size ?? 0) > MAX_PHOTO_BYTES ? error : "")}
    />
  </label>
);
