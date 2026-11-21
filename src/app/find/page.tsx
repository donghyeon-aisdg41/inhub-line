// 맞춤형 질문 (4단계, 단계마다 질문 2개). 추천 결과에서 '답변 고치기'로 돌아오면 주소의 답변을 미리 채운다.
import type { Metadata } from "next";
import { Suspense } from "react";
import FindWizard from "./FindWizard";
import { parseAnswers } from "@/lib/find-answers";

export const metadata: Metadata = { title: "맞춤 강사 찾기" };

export default function FindPage({ searchParams }: PageProps<"/find">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-6">
      {/* 주소의 답변(searchParams)은 접속할 때마다 달라서 Suspense 안에서 그린다 (Next.js 16) */}
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">질문을 준비하는 중…</p>}>
        {searchParams.then((params) => (
          <FindWizard initial={parseAnswers(params)} />
        ))}
      </Suspense>
    </main>
  );
}
