import Image from "next/image";
import { FIGMA_V31 } from "@/lib/figma-v31-landing";

/** Raster export from Figma nodes 46:1956 (hero) / 46:1997 (CTA) — not reassembled SVG layers. */
export function CoilIllustration({
  className = "",
  variant = "hero",
}: {
  className?: string;
  variant?: "hero" | "cta";
}) {
  const src = variant === "cta" ? FIGMA_V31.landingCtaSnake : FIGMA_V31.landingHeroSnake;
  const sizes = variant === "cta" ? "326px" : "664px";

  return (
    <div className={`relative aspect-square w-full ${className}`}>
      <Image
        src={src}
        alt=""
        fill
        className="sf-pixel-art object-contain"
        sizes={sizes}
        priority={variant === "hero"}
      />
    </div>
  );
}