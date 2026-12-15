/** Figma node 46:1118 — V3 / Arcade feature */
export function ArcadeFeatureCard({
  number,
  title,
  detail,
}: {
  number: string;
  title: string;
  detail: string;
}) {
  return (
    <article className="sf-card flex min-h-[210px] flex-col border-2 p-5">
      <p className="sf-pixel-display text-2xl text-sf-frost">{number}</p>
      <h3 className="sf-pixel-display mt-3 text-[2rem] leading-tight text-sf-snow sm:text-[2.375rem]">
        {title}
      </h3>
      <p className="mt-4 flex-1 text-[1.05rem] leading-snug text-sf-muted">{detail}</p>
      <div className="mt-6 h-[5px] w-16 bg-sf-voltage" aria-hidden />
    </article>
  );
}