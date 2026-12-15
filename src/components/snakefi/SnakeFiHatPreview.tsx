"use client";

import * as React from "react";
import { SantaHatLogo, type SantaHatLogoApi } from "@/components/ui/santa-hat-logo";

const HAT =
  "https://cdn.21st.dev/assets/mirror/5c/5ca3c9addebe72203291ee8af7d1493bbc80fe2202c9aed03a760771c71381c9.webp";
const GROUND =
  "https://cdn.21st.dev/assets/mirror/81/81d985b1eeece9b38c55aa0b7b448f61d657435459ae349d18eef094bf8b1216.webp";
const SCENE =
  "https://images.unsplash.com/photo-1543584757-8f40a802e37f?auto=format&fit=crop&w=2400&q=80";

const GROUND_BOX = [-0.5, 0.66, 2.55063, 0.64] as const;
const HAT_ANCHOR = [0.45, 0.5] as const;
const HAT_TAIL = [
  [0.765, 0.615],
  [0.96, 0.54],
  [1.03, 0.54],
  [1.03, 1.03],
  [0.69, 1.03],
  [0.69, 0.77],
  [0.765, 0.72],
] as const;
const TOP_FACE = 0.0318;

const PREVIEW_STYLE = `
.sf-hat-root{color:oklch(0.97 0.014 80)}
.sf-hat-stage{position:relative;isolation:isolate;width:100%;min-height:220px;height:100%;overflow:hidden;border-radius:0 0 1rem 1rem;background:linear-gradient(165deg,oklch(0.22 0.04 285),oklch(0.14 0.03 50) 55%)}
.sf-hat-bg{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;object-position:50% 62%;opacity:.42;mix-blend-mode:soft-light;user-select:none;pointer-events:none}
.sf-hat-veil{position:absolute;inset:0;pointer-events:none;background:radial-gradient(70% 55% at 50% 58%,rgb(20 10 32 / 0),rgb(12 6 18 / .72) 100%),linear-gradient(180deg,rgb(12 6 18 / .55),rgb(12 6 18 / 0) 38%)}
.sf-hat-logo{position:absolute;inset:0}
.sf-hat-copy{position:absolute;left:0;right:0;top:clamp(10px,5%,36px);display:flex;flex-direction:column;align-items:center;gap:.35em;padding:0 14px;text-align:center;pointer-events:none}
.sf-hat-eyebrow{font-size:10px;letter-spacing:.28em;text-transform:uppercase;font-weight:600;color:oklch(0.78 0.12 290)}
.sf-hat-title{margin:0;font-size:clamp(20px,min(5vw,6vh),40px);line-height:1.05;font-weight:700;letter-spacing:-.02em;text-shadow:0 2px 20px rgb(8 4 16 / .75)}
.sf-hat-text{margin:.15em 0 0;max-width:22em;font-size:11px;line-height:1.45;color:oklch(0.92 0.02 80 / .82);text-shadow:0 1px 10px rgb(8 4 16 / .7)}
.sf-hat-foot{position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:center;gap:8px;pointer-events:none}
.sf-hat-btn{pointer-events:auto;display:inline-flex;align-items:center;gap:.45em;height:2.25em;padding:0 1.1em;border:1px solid rgb(255 255 255 / .18);border-radius:999px;font:inherit;font-size:11px;font-weight:600;color:oklch(0.98 0.01 80);background:rgb(26 13 36 / .72);backdrop-filter:blur(8px);cursor:pointer;transition:transform .35s ease,background-color .25s ease}
.sf-hat-btn:hover{background:rgb(44 22 56 / .82);transform:translateY(-1px)}
.sf-hat-btn:focus-visible{outline:2px solid rgb(255 255 255 / .9);outline-offset:2px}
@media (prefers-reduced-motion:reduce){.sf-hat-btn{transition:none}}
`;

/** Holiday lobby preview — SnakeFi avatar with interactive Santa hat. */
export function SnakeFiHatPreview() {
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const api = React.useRef<SantaHatLogoApi | null>(null);
  const [layout, setLayout] = React.useState({ base: 0.78, size: 0.34 });

  React.useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const h = Math.max(1, stage.clientHeight);
      const base = Math.min(0.84, Math.max(0.72, 0.68 + (h - 200) / 900));
      const size = Math.min(0.4, (base - 0.3) / 1.35);
      setLayout({ base, size });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="sf-hat-root pointer-events-auto absolute inset-0">
      <style>{PREVIEW_STYLE}</style>
      <div ref={stageRef} className="sf-hat-stage">
        <img className="sf-hat-bg" src={SCENE} alt="" draggable={false} />
        <div className="sf-hat-veil" aria-hidden="true" />
        <SantaHatLogo
          className="sf-hat-logo"
          src="/brand/snakefi-avatar.png"
          hat={HAT}
          alt="SnakeFi logo wearing a Santa hat"
          depth={TOP_FACE}
          hatTail={HAT_TAIL.map((p) => [p[0], p[1]])}
          hatAnchor={[...HAT_ANCHOR]}
          hatWidth={1.0101}
          hatX={0.809}
          hatY={0.0763}
          hatRotate={0}
          groundSrc={GROUND}
          groundBox={[...GROUND_BOX]}
          logoSize={layout.size}
          logoBase={layout.base}
          apiRef={api}
          snow={0.85}
          groundLight="rgb(170 150 236)"
          groundShade="rgb(84 58 132)"
        />
        <div className="sf-hat-copy">
          <div className="sf-hat-eyebrow">SnakeFi season</div>
          <h3 className="sf-hat-title">Happy holidays</h3>
          <p className="sf-hat-text">Hover to tip the hat. Click to toss it. The arena still runs behind.</p>
        </div>
        <div className="sf-hat-foot">
          <button type="button" className="sf-hat-btn" onClick={() => api.current?.replay()}>
            Replay drop
          </button>
        </div>
      </div>
    </div>
  );
}