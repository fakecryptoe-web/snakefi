export type SkinId = "classic" | "frost" | "coral" | "obsidian";

import { FIGMA } from "@/lib/figma-assets";

export type SkinDef = {
  id: SkinId;
  name: string;
  tag: string;
  label: string;
  figmaSprite: string;
  /** In-game atlas id (Figma static S-snake topology) */
  atlasId: string;
  figmaNode: string;
  color: string;
  belly: string;
  stripe: string;
};

/** Figma V3 Winter — Mascot & skins frame */
export const SKINS: SkinDef[] = [
  {
    id: "classic",
    name: "Snow Coil",
    tag: "Winter collection",
    label: "VIOLET",
    figmaSprite: FIGMA.skins.classic,
    atlasId: "snow-coil",
    figmaNode: "46:2168",
    color: "#9668F4",
    belly: "#5B379D",
    stripe: "#C4A5FF",
  },
  {
    id: "frost",
    name: "Glacier",
    tag: "Winter collection",
    label: "ICE",
    figmaSprite: FIGMA.skins.frost,
    atlasId: "glacier",
    figmaNode: "46:2178",
    color: "#9CEBFF",
    belly: "#3A7A9A",
    stripe: "#D6F5FF",
  },
  {
    id: "coral",
    name: "Candy Cane",
    tag: "Winter collection",
    label: "HOLIDAY",
    figmaSprite: FIGMA.skins.coral,
    atlasId: "candy-cane",
    figmaNode: "46:2187",
    color: "#EA536A",
    belly: "#F5F3FF",
    stripe: "#FF8A9B",
  },
  {
    id: "obsidian",
    name: "Evergreen",
    tag: "Winter collection",
    label: "FOREST",
    figmaSprite: FIGMA.skins.obsidian,
    atlasId: "evergreen",
    figmaNode: "46:2195",
    color: "#73D7AF",
    belly: "#2D5A45",
    stripe: "#FFCB79",
  },
];

export function skinById(id: string | undefined): SkinDef {
  return SKINS.find((skin) => skin.id === id) ?? SKINS[0];
}