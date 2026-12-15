export type ArenaId =
  | "classic"
  | "ranked"
  | "clan-wars"
  | "battle-royale"
  | "winter"
  | "training";

export type ArenaDefinition = {
  id: ArenaId;
  title: string;
  tagline: string;
  href: string;
  playersLabel: string;
  status: "live" | "coming-soon" | "seasonal";
  accent: string;
  figmaCard?: string;
};

export const ARENAS: ArenaDefinition[] = [
  {
    id: "classic",
    title: "CLASSIC ARENA",
    tagline: "Free-for-all. Grow, collide, dominate.",
    href: "/play/classic",
    playersLabel: "Up to 50 (target)",
    status: "live",
    accent: "#9668F4",
    figmaCard: "73:107",
  },
  {
    id: "ranked",
    title: "RANKED ARENA",
    tagline: "5-minute matches. Seasonal MMR.",
    href: "/play/ranked",
    playersLabel: "Up to 24",
    status: "coming-soon",
    accent: "#9CEBFF",
    figmaCard: "73:147",
  },
  {
    id: "clan-wars",
    title: "CLAN WARS",
    tagline: "Purple vs Cyan. Capture the map.",
    href: "/play/clan-wars",
    playersLabel: "12 vs 12",
    status: "coming-soon",
    accent: "#C4A5FF",
    figmaCard: "73:189",
  },
  {
    id: "battle-royale",
    title: "BATTLE ROYALE",
    tagline: "One life. Shrinking safe zone.",
    href: "/play/battle-royale",
    playersLabel: "Up to 32",
    status: "coming-soon",
    accent: "#EA536A",
    figmaCard: "73:232",
  },
  {
    id: "winter",
    title: "WINTER ARENA",
    tagline: "Season 01 — Winter Genesis.",
    href: "/play/winter",
    playersLabel: "Seasonal",
    status: "seasonal",
    accent: "#9CEBFF",
    figmaCard: "73:277",
  },
  {
    id: "training",
    title: "TRAINING ARENA",
    tagline: "Bots only. Learn movement and boost.",
    href: "/play/training",
    playersLabel: "Solo",
    status: "live",
    accent: "#73D7AF",
    figmaCard: "73:327",
  },
];