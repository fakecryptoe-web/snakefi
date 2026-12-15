"use client";

import Script from "next/script";
import { useCallback, useEffect, useState } from "react";
import { SnakeFiMark } from "@/components/snakefi/Logo";

type Status = "idle" | "verifying" | "error";

declare global {
  interface Window {
    snakefiTurnstileOk?: (token: string) => void;
  }
}

export function TurnstileGate({
  siteKey,
  nextPath,
}: {
  siteKey: string;
  nextPath: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);

  const onToken = useCallback(
    async (token: string) => {
      setStatus("verifying");
      setMessage(null);
      try {
        const res = await fetch("/api/turnstile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        if (!res.ok) {
          setStatus("error");
          setMessage("Не прошла проверка. Обновите страницу и попробуйте снова.");
          return;
        }
        window.location.assign(nextPath);
      } catch {
        setStatus("error");
        setMessage("Сеть недоступна. Повторите попытку.");
      }
    },
    [nextPath],
  );

  useEffect(() => {
    window.snakefiTurnstileOk = onToken;
    return () => {
      delete window.snakefiTurnstileOk;
    };
  }, [onToken]);

  if (!siteKey) {
    return (
      <p className="text-center text-sm text-sf-muted">
        Защита Turnstile не настроена на сервере (нет ключа сайта).
      </p>
    );
  }

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        strategy="afterInteractive"
      />
      <div className="flex flex-col items-center gap-4">
        <SnakeFiMark className="h-14 w-14" />
        <p className="sf-eyebrow text-sf-lavender">Проверка безопасности</p>
        <p className="max-w-sm text-center text-sm text-sf-muted">
          Cloudflare убедится, что вы не бот, прежде чем открыть арену.
        </p>
        <div
          className="cf-turnstile min-h-[65px]"
          data-sitekey={siteKey}
          data-callback="snakefiTurnstileOk"
          data-theme="dark"
          data-language="ru"
        />
        {status === "verifying" ? (
          <p className="text-xs text-sf-lavender">Проверяем…</p>
        ) : null}
        {message ? <p className="text-center text-xs text-sf-ember">{message}</p> : null}
      </div>
    </>
  );
}