import type { SkinId } from "@/lib/skins";

export type AtlasManifest = {
  id: string;
  ledgerId: string;
  cellPx: number;
  sourceSvg: string;
  frames: {
    head: number;
    headW: number;
    headH: number;
    headY: number;
    body: { x: number; y: number; w: number; h: number };
    tail: { x: number; y: number; w: number; h: number };
    boost: { x: number; y: number; w: number; h: number };
  };
  headPoseOffsetRad?: number;
  render: {
    segmentSpacing: number;
    headScale: number;
    bodyScale: number;
    tailScale: number;
  };
};

type LoadedAtlas = {
  image: CanvasImageSource;
  manifest: AtlasManifest;
};

const ATLAS_INDEX: Record<
  SkinId,
  { png: string; json: string }
> = {
  classic: {
    png: "/brand/figma/skins/atlas/snow-coil.png",
    json: "/brand/figma/skins/atlas/snow-coil.json",
  },
  frost: {
    png: "/brand/figma/skins/atlas/glacier.png",
    json: "/brand/figma/skins/atlas/glacier.json",
  },
  coral: {
    png: "/brand/figma/skins/atlas/candy-cane.png",
    json: "/brand/figma/skins/atlas/candy-cane.json",
  },
  obsidian: {
    png: "/brand/figma/skins/atlas/evergreen.png",
    json: "/brand/figma/skins/atlas/evergreen.json",
  },
};

const cache = new Map<string, LoadedAtlas>();
let preloadPromise: Promise<void> | null = null;

export function atlasIdForLedgerSkin(skinId: SkinId): string {
  const map: Record<SkinId, string> = {
    classic: "snow-coil",
    frost: "glacier",
    coral: "candy-cane",
    obsidian: "evergreen",
  };
  return map[skinId];
}

export function ledgerSkinForAtlasId(atlasId: string): SkinId {
  if (atlasId === "glacier") return "frost";
  if (atlasId === "candy-cane") return "coral";
  if (atlasId === "evergreen") return "obsidian";
  return "classic";
}

async function loadOne(atlasId: string, paths: { png: string; json: string }) {
  const res = await fetch(paths.json);
  const manifest = (await res.json()) as AtlasManifest;
  const img = new Image();
  img.decoding = "async";
  img.src = paths.png;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error(`Atlas image failed: ${paths.png}`));
  });
  cache.set(atlasId, { image: img, manifest });
}

const ATLAS_IDS = ["snow-coil", "glacier", "candy-cane", "evergreen"] as const;

export function preloadSnakeAtlases() {
  if (!preloadPromise) {
    preloadPromise = (async () => {
      await Promise.all(
        ATLAS_IDS.map((id) =>
          loadOne(id, {
            png: `/brand/figma/skins/atlas/${id}.png`,
            json: `/brand/figma/skins/atlas/${id}.json`,
          }),
        ),
      );
    })();
  }
  return preloadPromise;
}

export function getAtlas(atlasId: string): LoadedAtlas | null {
  return cache.get(atlasId) ?? null;
}

/** 8-way head frame index from world angle (0 = east). */
export function headFrameIndex(angle: number, count = 8) {
  const a = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  return Math.round(a / ((Math.PI * 2) / count)) % count;
}

export function drawAtlasSprite(
  ctx: CanvasRenderingContext2D,
  atlasId: string,
  kind: "head" | "body" | "tail" | "boost",
  x: number,
  y: number,
  angle: number,
  opts?: { headDir?: number; alpha?: number },
) {
  const loaded = getAtlas(atlasId);
  if (!loaded) return false;

  const { image, manifest } = loaded;
  const f = manifest.frames;
  const r = manifest.render;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (opts?.alpha !== undefined) ctx.globalAlpha = opts.alpha;

  if (kind === "head") {
    const scale = r.headScale;
    const pose = manifest.headPoseOffsetRad ?? Math.PI / 4;
    ctx.translate(x, y);
    ctx.rotate(angle + pose);
    ctx.drawImage(
      image,
      0,
      f.headY,
      f.headW,
      f.headH,
      (-f.headW * scale) / 2,
      (-f.headH * scale) / 2,
      f.headW * scale,
      f.headH * scale,
    );
  } else if (kind === "body") {
    ctx.translate(x, y);
    ctx.rotate(angle);
    const scale = r.bodyScale;
    ctx.drawImage(
      image,
      f.body.x,
      f.body.y,
      f.body.w,
      f.body.h,
      (-f.body.w * scale) / 2,
      (-f.body.h * scale) / 2,
      f.body.w * scale,
      f.body.h * scale,
    );
  } else if (kind === "tail") {
    ctx.translate(x, y);
    ctx.rotate(angle);
    const scale = r.tailScale;
    ctx.drawImage(
      image,
      f.tail.x,
      f.tail.y,
      f.tail.w,
      f.tail.h,
      (-f.tail.w * scale) / 2,
      (-f.tail.h * scale) / 2,
      f.tail.w * scale,
      f.tail.h * scale,
    );
  } else {
    ctx.translate(x, y);
    ctx.rotate(angle);
    const scale = r.bodyScale * 0.65;
    ctx.drawImage(
      image,
      f.boost.x,
      f.boost.y,
      f.boost.w,
      f.boost.h,
      (-f.boost.w * scale) / 2,
      (-f.boost.h * scale) / 2,
      f.boost.w * scale,
      f.boost.h * scale,
    );
  }

  ctx.restore();
  return true;
}