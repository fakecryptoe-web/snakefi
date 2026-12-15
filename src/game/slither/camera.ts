import { SLITHER_CAMERA, VIEW } from "@/game/slither/config";
import type { Worm } from "@/game/slither/worm";

export class SlitherCamera {
  x = VIEW.width / 2;
  y = VIEW.height / 2;
  zoom = 1;

  follow(target: Worm | null, worldW: number, worldH: number) {
    if (!target || target.dead) return;
    const z =
      SLITHER_CAMERA.zoomMax +
      (SLITHER_CAMERA.zoomMin - SLITHER_CAMERA.zoomMax) *
        Math.min(1, target.mass * SLITHER_CAMERA.zoomMassScale);
    this.zoom += (z - this.zoom) * SLITHER_CAMERA.smooth;
    const vx = target.x;
    const vy = target.y;
    this.x += (vx - this.x) * SLITHER_CAMERA.smooth;
    this.y += (vy - this.y) * SLITHER_CAMERA.smooth;

    const hw = (VIEW.width / 2) * this.zoom;
    const hh = (VIEW.height / 2) * this.zoom;
    this.x = Math.max(hw, Math.min(worldW - hw, this.x));
    this.y = Math.max(hh, Math.min(worldH - hh, this.y));
  }

  worldToScreen(wx: number, wy: number) {
    const sx = (wx - this.x) * this.zoom + VIEW.width / 2;
    const sy = (wy - this.y) * this.zoom + VIEW.height / 2;
    return { x: sx, y: sy };
  }

  screenToWorld(sx: number, sy: number) {
    const wx = (sx - VIEW.width / 2) / this.zoom + this.x;
    const wy = (sy - VIEW.height / 2) / this.zoom + this.y;
    return { x: wx, y: wy };
  }
}