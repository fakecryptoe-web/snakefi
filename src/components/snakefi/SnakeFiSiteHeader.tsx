import { SnakeFiLogo } from "@/components/snakefi/Logo";
import { PixelButton } from "@/components/snakefi/PixelButton";
import type { LobbyTab } from "@/components/snakefi/SnakeFiNav";

type NavId = LobbyTab | "how";

const NAV: { id: NavId; label: string }[] = [
  { id: "play", label: "PLAY" },
  { id: "skins", label: "SKINS" },
  { id: "leaderboard", label: "LEADERBOARD" },
  { id: "how", label: "FAQ" },
];

export function SnakeFiSiteHeader({
  active,
  onNav,
  onPlayNow,
  onHome,
  showWallet = true,
  walletLabel = "Connect wallet",
  onWallet,
}: {
  active?: LobbyTab | null;
  onNav: (id: NavId) => void;
  onPlayNow: () => void;
  onHome?: () => void;
  showWallet?: boolean;
  walletLabel?: string;
  onWallet?: () => void;
}) {
  return (
    <header className="bg-sf-midnight">
      <div className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-10 sm:py-5">
        <button type="button" className="text-left" onClick={onHome}>
          <SnakeFiLogo />
        </button>

        <nav
          className="order-3 flex w-full flex-wrap items-center justify-center gap-2 md:order-none md:flex-1"
          aria-label="Main"
        >
          {NAV.map((link) => {
            const isTab = link.id !== "how";
            const isActive =
              isTab && (link.id === active || (active == null && link.id === "play"));
            return (
              <button
                key={link.id}
                type="button"
                className="sf-site-nav-box"
                data-active={isActive}
                data-variant={isActive ? "filled" : "outline"}
                onClick={() => onNav(link.id)}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="sf-site-header-actions flex shrink-0 flex-wrap items-stretch justify-end gap-2">
          {showWallet !== false && onWallet ? (
            <button
              type="button"
              className="sf-site-header-wallet max-w-[11rem] truncate"
              onClick={onWallet}
            >
              {walletLabel?.trim() || "Connect wallet"}
            </button>
          ) : null}
          <PixelButton compact className="shrink-0" onClick={onPlayNow}>
            PLAY NOW&nbsp;&gt;
          </PixelButton>
        </div>
      </div>
      <div className="mx-5 h-0.5 bg-sf-border sm:mx-10" aria-hidden />
    </header>
  );
}