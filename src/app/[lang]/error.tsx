"use client"; // 오류 화면은 브라우저에서 그려야 한다 (Next.js 규칙)

// 예상하지 못한 오류가 났을 때 보이는 안내. 상단 메뉴와 하단 연락처는 그대로 보인다.
import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";
import { SITE_CONTACT } from "@/lib/constants/site";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const { m } = useI18n();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col items-center gap-3 px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">{m.error.title}</h1>
      <p className="text-base text-ink-muted">
        {fmt(m.error.body, { phone: SITE_CONTACT.phone, channel: SITE_CONTACT.kakaoChannel })}
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Button size="lg" onClick={() => retry()}>
          {m.error.retry}
        </Button>
        <ButtonLink href="/" variant="secondary" size="lg">
          {m.common.backHome}
        </ButtonLink>
      </div>
    </main>
  );
}
