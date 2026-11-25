// 맞춤형 질문 (채팅처럼 8개를 하나씩). 추천 결과에서 '답변 고치기'로 돌아오면 주소의 답변을 미리 채운다.
import type { Metadata } from "next";
import { Suspense } from "react";
import FindChat from "./FindChat";
import { getI18n } from "@/i18n/server";
import { listPublicInstructors } from "@/lib/data/public-instructors";
import { parseAnswers, type FindAnswers } from "@/lib/find-answers";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.find.metaTitle };
}

export default async function FindPage({ searchParams }: PageProps<"/[lang]/find">) {
  const { m } = await getI18n();
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col px-4">
      {/* 주소의 답변(searchParams)은 접속할 때마다 달라서 Suspense 안에서 그린다 (Next.js 16) */}
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">{m.find.preparing}</p>}>
        {searchParams.then((params) => (
          <Find initial={parseAnswers(params)} />
        ))}
      </Suspense>
    </main>
  );
}

/** 강사가 있는 나라를 먼저 보여 주려고 나라 목록을 함께 넘긴다. 못 읽어도 질문은 할 수 있게 한다. */
async function Find({ initial }: { initial: FindAnswers }) {
  const instructors = await listPublicInstructors().catch(() => []);
  return <FindChat initial={initial} countries={[...new Set(instructors.map((i) => i.nationality))]} />;
}
