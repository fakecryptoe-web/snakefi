"use client";

import dynamic from "next/dynamic";
import { SnakeFiMark } from "@/components/snakefi/Logo";

const Game = dynamic(() => import("@/components/Game"), {
  ssr: false,
  loading: () => (
    <div className="sf-shell grid h-dvh place-items-center text-sf-ice">
      <div className="sf-enter text-center">
        <SnakeFiMark className="mx-auto h-16 w-16" />
        <p className="sf-pixel-display mt-4 text-xs text-sf-frost">SNAKEFI</p>
        <p className="mt-3 text-base text-sf-muted">Loading winter arena…</p>
      </div>
    </div>
  ),
});

export default function GameShell() {
  return <Game />;
}
