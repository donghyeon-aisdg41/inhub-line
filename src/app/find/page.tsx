// 맞춤형 질문 (채팅처럼 8개를 하나씩). 추천 결과에서 '답변 고치기'로 돌아오면 주소의 답변을 미리 채운다.
import type { Metadata } from "next";
import { Suspense } from "react";
import FindChat from "./FindChat";
import { parseAnswers } from "@/lib/find-answers";

export const metadata: Metadata = { title: "맞춤 강사 찾기" };

export default function FindPage({ searchParams }: PageProps<"/find">) {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col px-4">
      {/* 주소의 답변(searchParams)은 접속할 때마다 달라서 Suspense 안에서 그린다 (Next.js 16) */}
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">질문을 준비하는 중…</p>}>
        {searchParams.then((params) => (
          <FindChat initial={parseAnswers(params)} />
        ))}
      </Suspense>
    </main>
  );
}
