import { SnakeFiLogo } from "@/components/snakefi/Logo";

export type LobbyTab = "play" | "skins" | "leaderboard";

const LINKS: { id: LobbyTab; label: string }[] = [
  { id: "play", label: "Play" },
  { id: "skins", label: "Skins" },
  { id: "leaderboard", label: "Leaderboard" },
];

function NavTabs({
  tab,
  onTab,
  className = "",
}: {
  tab: LobbyTab;
  onTab: (tab: LobbyTab) => void;
  className?: string;
}) {
  return (
    <nav className={`flex flex-wrap items-center justify-center gap-2 ${className}`} aria-label="Main">
      {LINKS.map((link) => (
        <button
          key={link.id}
          type="button"
          onClick={() => onTab(link.id)}
          className="sf-nav-tab"
          data-active={link.id === tab}
        >
          {link.label}
        </button>
      ))}
    </nav>
  );
}

export function SnakeFiNav({
  tab,
  onTab,
  onWallet,
  walletLabel,
  variant = "lobby",
  onExit,
}: {
  tab: LobbyTab;
  onTab: (tab: LobbyTab) => void;
  onWallet: () => void;
  walletLabel: string;
  variant?: "lobby" | "hud";
  onExit?: () => void;
}) {
  if (variant === "hud") {
    return (
      <header className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-sf-border bg-sf-midnight px-5 py-3 sm:px-10">
        <SnakeFiLogo compact />
        <p className="sf-pixel-display text-base text-sf-frost sm:text-[1.1rem]">WINTER ARENA</p>
        <div className="flex items-center gap-2">
          <button type="button" className="sf-btn-secondary !text-[10px] hidden sm:inline" onClick={onWallet}>
            Cash out
          </button>
          <button type="button" className="sf-btn-secondary !text-[10px]" onClick={onExit}>
            Exit match
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-sf-midnight">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-10 sm:py-5">
        <SnakeFiLogo />
        <NavTabs tab={tab} onTab={onTab} className="order-3 w-full md:order-none md:w-auto" />
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="sf-btn-secondary max-w-[11rem] truncate !text-[11px]"
            onClick={onWallet}
          >
            {walletLabel}
          </button>
          <p className="sf-pixel-display hidden text-xl text-sf-frost sm:block sm:text-[1.55rem]">
            WINTER / 2027
          </p>
        </div>
      </div>
      <div className="mx-5 h-0.5 bg-sf-border sm:mx-10" aria-hidden />
    </header>
  );
}

export { LINKS };