import sharp from "sharp";
import path from "node:path";

const SCALE = 4;
const CELL = Math.round(7.1 * SCALE);
const svg = path.join(import.meta.dirname, "../public/brand/figma/skin-snow-coil.svg");
const out = path.join(import.meta.dirname, "../public/brand/figma/skins/atlas/_debug");

const width = Math.round(113.6 * SCALE);
const height = Math.round(142 * SCALE);
const raster = await sharp(svg).resize(width, height, { kernel: sharp.kernel.nearest }).png().toBuffer();

import fs from "node:fs";
fs.mkdirSync(out, { recursive: true });

for (let gy = 0; gy < 20; gy++) {
  for (let gx = 0; gx < 16; gx++) {
    try {
      const tile = await sharp(raster)
        .extract({ left: gx * CELL, top: gy * CELL, width: CELL, height: CELL })
        .png()
        .toBuffer();
      const meta = await sharp(tile).stats();
      const a = meta.channels[3]?.mean ?? 255;
      if (a < 10) continue;
      fs.writeFileSync(path.join(out, `t${gy}_${gx}.png`), tile);
    } catch {
      /* edge */
    }
  }
}
console.log("Wrote non-empty tiles to", out);