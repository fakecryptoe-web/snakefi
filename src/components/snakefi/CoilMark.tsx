/** Pixel S mark — Figma brand kit (Voltage + snow cap) */
export function CoilMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      className={`sf-pixel-art ${className}`}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect width="48" height="48" fill="#151426" stroke="#3A3155" strokeWidth="2" />
      <rect x="10" y="8" width="10" height="4" fill="#F5F3FF" />
      <rect x="8" y="10" width="4" height="4" fill="#F5F3FF" />
      <rect x="18" y="10" width="4" height="4" fill="#F5F3FF" />
      <rect x="12" y="12" width="8" height="2" fill="#EA536A" />
      <path
        d="M34 14c-6-2-14 2-16 9-2 7 2 13 9 16 5 2 10 1 13-3 3-4 2-10-2-13-4-3-9-2-12 2 2 2 3 6 1 8-3 4-8 5-12 3-6-3-10-9-7-15 3-8 12-13 22-10"
        fill="#9668F4"
        stroke="#5B379D"
        strokeWidth="1.5"
      />
      <rect x="16" y="16" width="3" height="3" fill="#0A0913" />
      <rect x="17" y="15" width="1" height="1" fill="#F5F3FF" />
    </svg>
  );
}

export function CoilMascot({ className = "h-32 w-32" }: { className?: string }) {
  return (
    <svg
      className={`sf-pixel-art ${className}`}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect x="28" y="18" width="24" height="8" fill="#F5F3FF" />
      <rect x="24" y="22" width="8" height="8" fill="#F5F3FF" />
      <rect x="48" y="22" width="8" height="8" fill="#F5F3FF" />
      <rect x="32" y="26" width="16" height="4" fill="#EA536A" />
      <path
        d="M88 42c-10-16-34-24-50-14-18 10-20 34-8 48 10 10 26 12 40 6 14-8 22-24 16-40-6-18-28-28-48-18 10 4 16 14 12 24-4 12-16 20-30 16-14-4-22-18-16-32 8-16 28-26 48-16 14 8 22 22 22 38"
        fill="#9668F4"
        stroke="#5B379D"
        strokeWidth="2.5"
      />
      <circle cx="42" cy="48" r="5" fill="#0A0913" />
      <circle cx="44" cy="46" r="2" fill="#F5F3FF" />
      <ellipse cx="78" cy="88" rx="28" ry="8" fill="#000" opacity="0.25" />
    </svg>
  );
}