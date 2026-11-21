// 맞춤형 질문 8단계. 추천 결과에서 '답변 고치기'로 돌아오면 주소의 답변을 미리 채운다.
import type { Metadata } from "next";
import { Suspense } from "react";
import FindWizard from "./FindWizard";
import { parseAnswers } from "@/lib/find-answers";

export const metadata: Metadata = { title: "맞춤 강사 찾기" };

export default function FindPage({ searchParams }: PageProps<"/find">) {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-8">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-bold text-brand">맞춤 강사 찾기</p>
        <p className="text-base text-ink-muted">8가지 질문에 답하면 우리 수업에 맞는 강사를 추천해 드려요. 1분이면 끝나요.</p>
      </div>

      {/* 주소의 답변(searchParams)은 접속할 때마다 달라서 Suspense 안에서 그린다 (Next.js 16) */}
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">질문을 준비하는 중…</p>}>
        {searchParams.then((params) => (
          <FindWizard initial={parseAnswers(params)} />
        ))}
      </Suspense>
    </main>
  );
}
