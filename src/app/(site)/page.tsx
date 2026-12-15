"use client";

import { useRouter } from "next/navigation";
import { LandingPage } from "@/components/snakefi/LandingPage";

export default function HomePage() {
  const router = useRouter();

  return (
    <LandingPage
      onPlayFree={() => router.push("/arenas")}
      onConnectWallet={() => {
        window.dispatchEvent(new CustomEvent("snakefi:open-wallet"));
      }}
    />
  );
}