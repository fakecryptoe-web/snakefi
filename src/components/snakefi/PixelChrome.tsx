/** Sitewide retro CRT chrome — scanlines + purple vignette, no pointer capture. */
export function PixelChrome() {
  return (
    <>
      <div className="sf-pixel-vignette pointer-events-none fixed inset-0 z-[58]" aria-hidden />
      <div className="sf-pixel-scanlines pointer-events-none fixed inset-0 z-[59]" aria-hidden />
    </>
  );
}