export type SiteNavId =
  | "home"
  | "arenas"
  | "pass"
  | "skins"
  | "ranks"
  | "clans"
  | "ecosystem"
  | "profile";

export type SiteNavItem = {
  id: SiteNavId;
  label: string;
  href: string;
  /** Shown in desktop bar (Figma 73:84 primary row). */
  primary?: boolean;
};

/** V3.2 desktop header — compact tabs; extended items in mobile drawer. */
export const SITE_NAV: SiteNavItem[] = [
  { id: "home", label: "HOME", href: "/", primary: true },
  { id: "arenas", label: "ARENAS", href: "/arenas", primary: true },
  { id: "pass", label: "PASS", href: "/battle-pass", primary: true },
  { id: "skins", label: "SKINS", href: "/skins", primary: true },
  { id: "ranks", label: "RANKS", href: "/leaderboard", primary: true },
  { id: "clans", label: "CLANS", href: "/clans" },
  { id: "ecosystem", label: "ECOSYSTEM", href: "/ecosystem" },
  { id: "profile", label: "PROFILE", href: "/profile" },
];

export function navItemForPath(pathname: string): SiteNavId | null {
  const hit = SITE_NAV.find(
    (item) => item.href === pathname || (item.href !== "/" && pathname.startsWith(item.href)),
  );
  return hit?.id ?? null;
}