"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GlobalNav } from "@/components/shell/GlobalNav";
import { loadLedger } from "@/lib/ledger";

const AgentWithdrawModal = dynamic(
  () => import("@/components/AgentWithdrawModal").then((m) => m.AgentWithdrawModal),
  { ssr: false },
);

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [cashOpen, setCashOpen] = useState(false);

  const walletLabel = useCallback(() => {
    const address = loadLedger().address.trim();
    if (!address) return "CONNECT WALLET";
    return `${address.slice(0, 4)}…${address.slice(-4)}`;
  }, []);

  const [wallet, setWallet] = useState(walletLabel);

  function refreshWallet() {
    setWallet(walletLabel());
  }

  useEffect(() => {
    const onOpen = () => setCashOpen(true);
    window.addEventListener("snakefi:open-wallet", onOpen);
    return () => window.removeEventListener("snakefi:open-wallet", onOpen);
  }, []);

  return (
    <div className="sf-shell flex min-h-dvh flex-col bg-sf-midnight text-sf-snow">
      <GlobalNav
        walletLabel={wallet}
        onWallet={() => {
          refreshWallet();
          setCashOpen(true);
        }}
        onPlayNow={() => router.push("/arenas")}
      />
      <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      {cashOpen ? (
        <AgentWithdrawModal
          open
          onClose={() => {
            setCashOpen(false);
            refreshWallet();
          }}
        />
      ) : null}
    </div>
  );
}