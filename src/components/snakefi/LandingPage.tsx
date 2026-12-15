"use client";

import Image from "next/image";
import { ArcadeFeatureCard } from "@/components/snakefi/ArcadeFeatureCard";
import { PixelButton } from "@/components/snakefi/PixelButton";
import type { LobbyTab } from "@/components/snakefi/SnakeFiNav";
import { FIGMA_V31 } from "@/lib/figma-v31-landing";

type NavId = LobbyTab | "how";

/** Figma 46:965 — Winter hero panel proportions (1360×564). */
function FigmaWinterHeroPanel({
  onPlayFree,
  onConnectWallet,
}: {
  onPlayFree: () => void;
  onConnectWallet: () => void;
}) {
  return (
    <section
      className="relative aspect-[1360/564] w-full overflow-hidden border-2 border-sf-border bg-[#151426]"
      data-figma-node="46:965"
    >
      {/* Figma 46:1956 — exported illustration (PNG @2x), not layered SVG. */}
      <div
        className="pointer-events-none absolute aspect-square w-[48.9%] max-w-[664px]"
        style={{ right: "0.8%", top: "-9.3%" }}
        data-figma-node="46:1956"
      >
        <Image
          src={FIGMA_V31.landingHeroSnake}
          alt=""
          fill
          className="sf-pixel-art object-contain"
          sizes="(max-width: 1024px) 50vw, 664px"
          priority
        />
      </div>

      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 bg-[#302d4a]"
        style={{ height: "2.13%" }}
        data-figma-node="46:1094"
        aria-hidden
      />

      <HeroCopy onPlayFree={onPlayFree} onConnectWallet={onConnectWallet} />
    </section>
  );
}

function HeroCopy({
  onPlayFree,
  onConnectWallet,
}: {
  onPlayFree: () => void;
  onConnectWallet: () => void;
}) {
  return (
    <div className="relative z-[1] flex h-full flex-col justify-center px-[3%] py-[7%] max-w-[54%]">
      <p
        className="sf-pixel-display inline-block w-fit border-2 border-sf-border bg-[#201d35] px-3 py-1.5 text-[clamp(0.85rem,1.6vw,1.375rem)] text-sf-frost"
        data-figma-node="46:1095"
      >
        SOLANA / SEASON 01
      </p>

      <h1 className="mt-[4%] leading-[0.95]">
        <span
          className="sf-pixel-display block text-[clamp(2rem,5.8vw,5.125rem)] text-sf-snow"
          data-figma-node="46:1097"
        >
          THE WEB3
        </span>
        <span
          className="sf-pixel-display block text-[clamp(2rem,5.7vw,5.0625rem)] text-sf-lavender"
          data-figma-node="46:1098"
        >
          WINTER ARENA.
        </span>
      </h1>

      <p className="mt-[4%] text-[clamp(0.95rem,1.55vw,1.375rem)] text-sf-snow" data-figma-node="46:1099">
        Compete in a real-time snake arena.
      </p>
      <p
        className="mt-1 text-[clamp(0.9rem,1.35vw,1.1875rem)] text-sf-muted"
        data-figma-node="46:1100"
      >
        SOL rewards are planned; play free today.
      </p>

      <HeroActions onPlayFree={onPlayFree} onConnectWallet={onConnectWallet} />
    </div>
  );
}

function HeroActions({
  onPlayFree,
  onConnectWallet,
}: {
  onPlayFree: () => void;
  onConnectWallet: () => void;
}) {
  return (
    <>
      <HeroButtons onPlayFree={onPlayFree} onConnectWallet={onConnectWallet} />
      <p className="sf-eyebrow mt-[5%] !text-[12px] !tracking-[0.06em] text-sf-frost" data-figma-node="46:1105">
        SOLANA&nbsp;&nbsp;/&nbsp;&nbsp;NO DOWNLOAD REQUIRED
      </p>
    </>
  );
}

function HeroButtons({
  onPlayFree,
  onConnectWallet,
}: {
  onPlayFree: () => void;
  onConnectWallet: () => void;
}) {
  return (
    <div className="mt-[6%] flex flex-wrap items-start gap-3">
      <PixelButton className="!w-[220px] !max-w-full shrink-0" onClick={onPlayFree}>
        PLAY FREE&nbsp;&gt;
      </PixelButton>
      <div>
        <button
          type="button"
          className="sf-figma-connect-wallet"
          onClick={onConnectWallet}
          data-figma-node="63:57"
        >
          CONNECT WALLET
        </button>
        <p className="mt-2 text-[12px] text-sf-muted" data-figma-node="63:60">
          Wallet integration planned
        </p>
      </div>
    </div>
  );
}

export function LandingPage({
  onPlayFree,
  onConnectWallet,
}: {
  onNav?: (id: NavId) => void;
  onPlayFree: () => void;
  onConnectWallet: () => void;
}) {
  return (
    <div className="min-h-full text-sf-snow" data-figma-node="46:954">
      <LandingMain onPlayFree={onPlayFree} onConnectWallet={onConnectWallet} />
    </div>
  );
}

function LandingMain({
  onPlayFree,
  onConnectWallet,
}: {
  onPlayFree: () => void;
  onConnectWallet: () => void;
}) {
  return (
    <div className="mx-auto max-w-[90rem] px-5 pb-12 pt-6 sm:px-10 sm:pb-16 sm:pt-8">
      <FigmaWinterHeroPanel onPlayFree={onPlayFree} onConnectWallet={onConnectWallet} />

      <section id="how-it-works" className="mt-14 scroll-mt-6 sm:mt-16">
        <h2 className="sf-pixel-display text-[2.5rem] text-sf-snow" data-figma-node="46:1106">
          HOW IT WORKS
        </h2>
        <p className="mt-3 text-lg text-sf-muted" data-figma-node="46:1107">
          A free-to-play arcade with a Web3 roadmap.
        </p>
        <ul className="mt-8 grid gap-4 lg:grid-cols-3 lg:gap-[35px]">
          <li>
            <ArcadeFeatureCard
              number="01"
              title="WALLET"
              detail="Solana wallet sign-in is planned."
            />
          </li>
          <li>
            <ArcadeFeatureCard number="02" title="PLAY" detail="Compete for virtual points today." />
          </li>
          <li>
            <ArcadeFeatureCard
              number="03"
              title="SOL REWARDS"
              detail="Planned; no active SOL payouts."
            />
          </li>
        </ul>
      </section>

      <SeasonCta onPlayFree={onPlayFree} />

      <footer className="mt-14 border-t-2 border-sf-border pt-8 sm:mt-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="sf-pixel-display text-[1.625rem] text-sf-snow" data-figma-node="46:1116">
            SNAKEFI.XYZ
          </p>
          <p className="sf-footer-links sf-pixel-display" data-figma-node="46:1117">
            Community&nbsp;&nbsp;/&nbsp;&nbsp;Terms&nbsp;&nbsp;/&nbsp;&nbsp;Privacy
          </p>
        </div>
      </footer>
    </div>
  );
}

/** Figma 46:1108 — Season CTA */
function SeasonCta({ onPlayFree }: { onPlayFree: () => void }) {
  return (
    <section
      className="relative mt-14 aspect-[1360/280] w-full overflow-hidden border-2 border-sf-border bg-[#201d35] sm:mt-16"
      data-figma-node="46:1108"
    >
      <div
        className="pointer-events-none absolute aspect-square w-[23.9%] max-w-[326px]"
        style={{ right: "3.5%", top: "-9.6%" }}
        data-figma-node="46:1997"
      >
        <Image
          src={FIGMA_V31.landingCtaSnake}
          alt=""
          fill
          className="sf-pixel-art object-contain"
          sizes="326px"
        />
      </div>

      <div className="relative z-[1] flex h-full flex-col justify-center px-[2.5%] py-[5%] max-w-[70%]">
        <h2 className="sf-pixel-display text-[clamp(1.5rem,3.2vw,2.875rem)] leading-tight text-sf-snow">
          NEW YEAR. NEW CHALLENGES.
        </h2>
        <p className="mt-4 text-[clamp(0.95rem,1.4vw,1.25rem)] text-sf-muted">
          SOL rewards planned for a future release.
        </p>
        <PixelButton className="mt-6 !w-[220px]" onClick={onPlayFree}>
          PLAY FREE&nbsp;&gt;
        </PixelButton>
      </div>
    </section>
  );
}