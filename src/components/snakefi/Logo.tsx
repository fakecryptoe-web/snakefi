import Image from "next/image";
import { FIGMA } from "@/lib/figma-assets";

export function SnakeFiMark({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <Image
      src={FIGMA.logoMark}
      alt="SnakeFi"
      width={48}
      height={48}
      className={`sf-pixel-art ${className} shrink-0 border-2 border-sf-border bg-sf-midnight`}
      priority
    />
  );
}

export function SnakeFiLogo({ compact }: { compact?: boolean; subtitle?: string }) {
  if (compact) {
    return <SnakeFiMark className="h-10 w-10" />;
  }

  return (
    <div className="flex items-center gap-3">
      <SnakeFiMark />
      <span className="sf-pixel-display text-[2rem] leading-none text-sf-snow">SNAKEFI</span>
    </div>
  );
}