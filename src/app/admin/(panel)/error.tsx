"use client"; // 오류 화면은 브라우저에서 그려야 한다 (Next.js 규칙)

// 관리자 화면에서 예상하지 못한 오류가 났을 때. 기술 용어 대신 할 일을 알려 준다. 왼쪽 메뉴는 그대로 보인다.
import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonClass } from "@/components/ui/Button";

export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-col items-center gap-3 px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">처리하지 못했어요</h1>
      <p className="text-base text-ink-muted">
        인터넷이 잠깐 끊겼거나, 방금 다른 곳에서 같은 내용을 바꿨을 수 있어요. 다시 시도해도 안 되면 로그아웃했다가 다시
        로그인해 보세요.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Button onClick={() => retry()}>다시 시도</Button>
        <Link href="/admin" className={buttonClass({ variant: "secondary" })}>
          대시보드로
        </Link>
      </div>
    </main>
  );
}
