/**
 * Build modular pixel-art atlases from Figma static S-snakes (same topology).
 * Source: public/brand/figma/skin-*.svg + Figma ref PNGs (node 46:2168…2195).
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC_SVG_DIR = path.join(ROOT, "public/brand/figma");
const OUT_DIR = path.join(ROOT, "public/brand/figma/skins/atlas");

/** Figma art uses ~7.1px grid; rasterize at 4× for crisp in-game scaling */
const SCALE = 4;
const UNIT = 7.1;
const CELL = Math.round(UNIT * SCALE);

const SKINS = [
  { id: "snow-coil", svg: "skin-snow-coil.svg", ledgerId: "classic" },
  { id: "glacier", svg: "skin-glacier.svg", ledgerId: "frost" },
  { id: "candy-cane", svg: "skin-candy-cane.svg", ledgerId: "coral" },
  { id: "evergreen", svg: "skin-evergreen.svg", ledgerId: "obsidian" },
];

/** Shared layout — identical vector topology (grid-debugged from raster) */
const CROPS = {
  /** Face + hat (top-right of static S) */
  head: { gx: 10, gy: 0, gw: 6, gh: 4 },
  /** Horizontal mid-body with lavender fill + outline */
  body: { gx: 8, gy: 10, gw: 8, gh: 2 },
  /** Tail tip (bottom-left) */
  tail: { gx: 0, gy: 17, gw: 3, gh: 3 },
  /** Highlight sparkle near head */
  boost: { gx: 12, gy: 2, gw: 2, gh: 2 },
};

const HEAD_DIRS = 1;

async function rasterizeSvg(svgFile) {
  const full = path.join(SRC_SVG_DIR, svgFile);
  const width = Math.round(113.6 * SCALE);
  const height = Math.round(142 * SCALE);
  return sharp(full)
    .resize(width, height, { kernel: sharp.kernel.nearest })
    .png()
    .toBuffer();
}

async function extract(buf, crop) {
  return sharp(buf)
    .extract({
      left: crop.gx * CELL,
      top: crop.gy * CELL,
      width: crop.gw * CELL,
      height: crop.gh * CELL,
    })
    .png()
    .toBuffer();
}

async function buildSkin(skin) {
  const raster = await rasterizeSvg(skin.svg);
  const headSrc = await extract(raster, CROPS.head);
  const bodySrc = await extract(raster, CROPS.body);
  const tailSrc = await extract(raster, CROPS.tail);
  const boostSrc = await extract(raster, CROPS.boost);

  const headW = CROPS.head.gw * CELL;
  const headH = CROPS.head.gh * CELL;
  const bodyW = CROPS.body.gw * CELL;
  const bodyH = CROPS.body.gh * CELL;
  const tailW = CROPS.tail.gw * CELL;
  const tailH = CROPS.tail.gh * CELL;
  const boostW = CROPS.boost.gw * CELL;
  const boostH = CROPS.boost.gh * CELL;

  const atlasW = Math.max(headW, bodyW + tailW + boostW + CELL);
  const atlasH = headH + bodyH + tailH + boostH + CELL * 3;

  const composites = [];
  const yHead = 0;
  composites.push({ input: headSrc, left: 0, top: yHead });

  const yBody = headH + CELL;
  composites.push({ input: bodySrc, left: 0, top: yBody });
  const yTail = yBody + bodyH + CELL;
  composites.push({ input: tailSrc, left: 0, top: yTail });
  composites.push({ input: boostSrc, left: tailW + CELL, top: yBody });

  const atlasPng = await sharp({
    create: {
      width: atlasW,
      height: atlasH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(composites)
    .png()
    .toBuffer();

  const manifest = {
    id: skin.id,
    ledgerId: skin.ledgerId,
    figmaNodes: {
      snowCoil: "46:2168",
      glacier: "46:2178",
      candyCane: "46:2187",
      evergreen: "46:2195",
    },
    scale: SCALE,
    cellPx: CELL,
    sourceSvg: `/brand/figma/${skin.svg}`,
    headPoseOffsetRad: Math.PI / 4,
    frames: {
      head: HEAD_DIRS,
      headW,
      headH,
      headY: 0,
      body: { x: 0, y: yBody, w: bodyW, h: bodyH },
      tail: { x: 0, y: yTail, w: tailW, h: tailH },
      boost: { x: tailW + CELL, y: yBody, w: boostW, h: boostH },
    },
    render: {
      segmentSpacing: 12,
      headScale: 0.38,
      bodyScale: 0.34,
      tailScale: 0.4,
    },
  };

  const outPng = path.join(OUT_DIR, `${skin.id}.png`);
  const outJson = path.join(OUT_DIR, `${skin.id}.json`);
  fs.writeFileSync(outPng, atlasPng);
  fs.writeFileSync(outJson, JSON.stringify(manifest, null, 2));
  console.log(`✓ ${skin.id} → ${outPng} (${atlasW}×${atlasH})`);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const skin of SKINS) {
  await buildSkin(skin);
}

const index = {
  skins: SKINS.map((s) => ({
    id: s.id,
    ledgerId: s.ledgerId,
    atlas: `/brand/figma/skins/atlas/${s.id}.png`,
    manifest: `/brand/figma/skins/atlas/${s.id}.json`,
  })),
};
fs.writeFileSync(path.join(OUT_DIR, "index.json"), JSON.stringify(index, null, 2));
console.log("Atlas index written.");