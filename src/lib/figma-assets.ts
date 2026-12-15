/** Local copies of Figma MCP assets (V3 Winter). Source: file NaaQfsJEfIkWRFYj6YHhg2 */

import { FIGMA_V31 } from "@/lib/figma-v31-landing";

export const FIGMA = {
  /** Recognizable pixel S — stars + snow cap (brand icon) */
  logoMark: "/brand/snakefi-mark-icon.png",
  logoMarkVector: "/brand/figma/logo-mark.svg",
  lobbyCoil: "/brand/figma/lobby-coil.svg",
  lobbySkinPreview: "/brand/figma/lobby-skin-preview.svg",
  coil: {
    body: "/brand/figma/coil-body.svg",
    face: "/brand/figma/coil-face.svg",
    hat: "/brand/figma/coil-santa-hat.svg",
    scarfCollar: "/brand/figma/coil-scarf-collar.svg",
    scarfTails: "/brand/figma/coil-scarf-tails.svg",
  },
  skins: {
    classic: "/brand/figma/skin-snow-coil.svg",
    frost: "/brand/figma/skin-glacier.svg",
    coral: "/brand/figma/skin-candy-cane.svg",
    obsidian: "/brand/figma/skin-evergreen.svg",
  },
  v31: FIGMA_V31,
} as const;