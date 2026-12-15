import type { Metadata, Viewport } from "next";
import { Inter, Pixelify_Sans } from "next/font/google";
import { SiteSnow } from "@/components/snakefi/SiteSnow";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

const pixelify = Pixelify_Sans({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "700"],
  variable: "--font-pixelify",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://snakefi.xyz"),
  title: "SnakeFi — Winter pixel arcade",
  description:
    "SnakeFi.io winter arena on Solana. Free play, seasonal skins, climb the ranks — official pixel arcade at snakefi.xyz.",
  alternates: { canonical: "https://snakefi.xyz" },
  icons: {
    icon: [{ url: "/brand/snakefi-mark-icon.png", type: "image/png" }],
    apple: [{ url: "/brand/snakefi-mark-icon.png", type: "image/png" }],
  },
  openGraph: {
    title: "SnakeFi — Winter pixel arcade",
    description: "V3 Winter arena. Outgrow. Outplay.",
    url: "https://snakefi.xyz",
    siteName: "SnakeFi",
    images: [{ url: "/brand/snakefi-avatar.png", width: 1080, height: 1080 }],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0913",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" data-theme="snakefi-winter" className={`${inter.variable} ${pixelify.variable} h-full`}>
      <body className={`${inter.className} sf-shell h-full antialiased`}>
        <SiteSnow />
        {children}
      </body>
    </html>
  );
}