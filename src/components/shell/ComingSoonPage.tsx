import Link from "next/link";

export function ComingSoonPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <ComingSoonSection>
      <h1 className="sf-pixel-display text-3xl text-sf-snow sm:text-4xl">{title}</h1>
      <p className="mt-4 max-w-lg text-base text-sf-muted">{description}</p>
      <p className="sf-season-tag mt-8 inline-block text-sm">COMING SOON</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/arenas" className="sf-v32-compact-primary inline-flex">
          BACK TO ARENAS
        </Link>
        <Link href="/" className="sf-v32-nav-tab inline-flex items-center px-4">
          HOME
        </Link>
      </div>
    </ComingSoonSection>
  );
}

function ComingSoonSection({ children }: { children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-[90rem] px-5 py-12 sm:px-10 sm:py-16">
      {children}
    </section>
  );
}