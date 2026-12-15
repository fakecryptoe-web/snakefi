"use client";

import { useEffect, useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
};

/**
 * Full-page ChatGPT wallet host inside an iframe (same origin as /api/*).
 */
export function AgentWithdrawModal({ open, onClose }: Props) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!open) setReady(false);
  }, [open]);

  if (!open) return null;

  return (
    <div className="pointer-events-auto fixed inset-0 z-[200] bg-black/80">
      <button
        type="button"
        onClick={onClose}
        className="sf-btn-secondary absolute right-3 top-3 z-[9999] !px-3 !py-2 !text-[10px] sm:right-5 sm:top-5"
        aria-label="Close wallet"
      >
        Close
      </button>
      {!ready && (
        <div className="pointer-events-none absolute inset-0 z-[205] grid place-items-center">
          <p className="sf-eyebrow animate-pulse text-sf-lavender">Opening wallet…</p>
        </div>
      )}
      <iframe
        title="Wallet"
        src="/agent-modal/wallet.html"
        className="h-full w-full border-0 bg-[#0c0b10]"
        allow="clipboard-write *; publickey-credentials-get *; bluetooth *; usb *"
        onLoad={() => setReady(true)}
      />
    </div>
  );
}