import { TurnstileGate } from "@/components/snakefi/TurnstileGate";
import { safeRedirectPath, turnstileSiteKey } from "@/lib/bot-gate";

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const nextPath = safeRedirectPath(next);
  const siteKey = turnstileSiteKey();

  return (
    <div className="grid h-dvh place-items-center px-4">
      <div className="sf-card sf-glass w-full max-w-md px-6 py-10">
        <TurnstileGate siteKey={siteKey} nextPath={nextPath} />
      </div>
    </div>
  );
}