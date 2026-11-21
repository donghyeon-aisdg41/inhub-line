"use client"; // 오류 화면은 브라우저에서 그려야 한다 (Next.js 규칙)

// 예상하지 못한 오류가 났을 때 보이는 한국어 안내. 상단 메뉴와 하단 연락처는 그대로 보인다.
import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { SITE_CONTACT } from "@/lib/constants/site";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col items-center gap-3 px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">잠시 문제가 생겼어요</h1>
      <p className="text-base text-ink-muted">
        다시 시도해 주세요. 계속 안 되면 아시안허브({SITE_CONTACT.phone})나 카카오톡 채널 {SITE_CONTACT.kakaoChannel}로 알려 주세요.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Button size="lg" onClick={() => retry()}>
          다시 시도하기
        </Button>
        <ButtonLink href="/" variant="secondary" size="lg">
          처음 화면으로
        </ButtonLink>
      </div>
    </main>
  );
}
