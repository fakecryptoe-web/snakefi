import type { ButtonHTMLAttributes, ReactNode } from "react";

/** Figma node 46:111 — V3 / Pixel button */
export function PixelButton({
  children,
  className = "",
  compact = false,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode; compact?: boolean }) {
  return (
    <button
      type="button"
      className={`sf-pixel-btn group relative w-full sm:w-auto ${compact ? "sf-pixel-btn--compact" : ""} ${className}`}
      {...rest}
    >
      <span className="sf-pixel-btn-shadow" aria-hidden />
      <span className="sf-pixel-btn-top" aria-hidden />
      <span className="sf-pixel-btn-label">{children}</span>
    </button>
  );
}