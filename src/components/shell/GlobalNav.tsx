"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SITE_NAV, type SiteNavId } from "@/lib/navigation";

const PRIMARY = SITE_NAV.filter((item) => item.primary);
const MORE = SITE_NAV.filter((item) => !item.primary);

export function GlobalNav({
  walletLabel,
  onWallet,
  onPlayNow,
}: {
  walletLabel: string;
  onWallet: () => void;
  onPlayNow: () => void;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const active = SITE_NAV.find(
    (item) =>
      pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href)),
  )?.id;

  return (
    <header className="sf-v32-header shrink-0 bg-sf-midnight" data-figma-node="73:84">
      <div className="mx-auto flex h-[82px] max-w-[90rem] items-center gap-2 px-5 sm:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <span className="relative block h-10 w-10 shrink-0 overflow-hidden border border-sf-border bg-sf-arcade">
            <Image
              src="/brand/snakefi-mark-icon.png"
              alt=""
              width={40}
              height={40}
              className="sf-pixel-art h-full w-full object-cover"
              priority
            />
          </span>
          <span className="sf-pixel-display hidden text-[1.35rem] text-sf-snow sm:inline">
            SNAKEFI.XYZ
          </span>
        </Link>

        <nav className="hidden flex-1 flex-wrap items-center justify-center gap-2 lg:flex" aria-label="Main">
          {PRIMARY.map((item) => (
            <NavTab key={item.id} item={item} active={active === item.id} />
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            className="sf-v32-more-btn lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
          >
            MENU
          </button>

          <button type="button" className="sf-v32-wallet-btn hidden sm:inline-flex" onClick={onWallet}>
            {walletLabel}
          </button>

          <button type="button" className="sf-v32-compact-primary" onClick={onPlayNow}>
            PLAY NOW&nbsp;&gt;
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="border-t border-sf-border px-5 py-3 lg:hidden">
          <div className="flex flex-wrap gap-2">
            {SITE_NAV.map((item) => (
              <NavTab key={item.id} item={item} active={active === item.id} onNavigate={() => setMenuOpen(false)} />
            ))}
          </div>
          <button type="button" className="sf-v32-wallet-btn mt-3 w-full sm:hidden" onClick={onWallet}>
            {walletLabel}
          </button>
        </div>
      ) : null}

      <div className="mx-5 h-px bg-sf-border sm:mx-8" aria-hidden />
    </header>
  );
}

function NavTab({
  item,
  active,
  onNavigate,
}: {
  item: { id: SiteNavId; label: string; href: string };
  active: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={active ? "sf-v32-nav-tab sf-v32-nav-tab--active" : "sf-v32-nav-tab"}
      data-figma-node={active ? "73:53" : "73:51"}
    >
      {item.label}
    </Link>
  );
}