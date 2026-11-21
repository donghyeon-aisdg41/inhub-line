// 강의 요청 폼: 강사 상세에서 '이 강사에게 요청하기'로 들어온다. 질문 답변과 강사 정보가 자동으로 넘어온다.
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import RequestForm from "./RequestForm";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  BUDGET_RANGES,
  CLASS_FORMATS,
  COUNTRIES,
  FIELDS,
  HEADCOUNT_RANGES,
  REGIONS,
  TARGETS,
  labelOf,
} from "@/lib/constants/options";
import { getPublicInstructor } from "@/lib/data/public-instructors";
import { formatDate } from "@/lib/dates";
import { answersToQuery, isComplete, parseAnswers, type FindAnswers } from "@/lib/find-answers";
import { formStartedAt } from "@/lib/spam-fields";

export const metadata: Metadata = { title: "강의 요청" };

export default function RequestPage({ searchParams }: PageProps<"/request">) {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-8">
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">요청서를 준비하는 중…</p>}>
        {searchParams.then((params) => (
          <RequestContent
            answers={parseAnswers(params)}
            instructorId={typeof params.instructor === "string" ? params.instructor : null}
          />
        ))}
      </Suspense>
    </main>
  );
}

async function RequestContent({ answers, instructorId }: { answers: FindAnswers; instructorId: string | null }) {
  const query = answersToQuery(answers);

  if (!isComplete(answers)) {
    return (
      <Card className="flex flex-col items-start gap-4">
        <h1 className="text-xl font-bold">수업 정보를 먼저 알려 주세요</h1>
        <p className="text-ink-muted">맞춤 질문 8가지에 답하면 강사를 추천해 드리고, 그 내용으로 바로 요청할 수 있어요.</p>
        <ButtonLink href="/find" size="lg">
          맞춤 질문 시작하기
        </ButtonLink>
      </Card>
    );
  }

  const instructor = instructorId ? await getPublicInstructor(instructorId) : null;
  const schedule = answers.flexible
    ? `아직 미정·협의 가능${answers.date ? ` (희망 ${formatDate(answers.date)})` : ""}`
    : [answers.date && formatDate(answers.date), answers.time].filter(Boolean).join(" ");

  return (
    <>
      <section className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">강의 요청</h1>
        <p className="text-base text-ink-muted">
          연락처를 남겨 주시면 아시안허브가 강사 일정을 확인하고 연락드려요. 아직 확정되는 건 아니에요.
        </p>
      </section>

      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold">요청 내용</h2>
          <Link href={`/find?${query}`} className="text-sm font-bold text-brand hover:underline">
            고치기
          </Link>
        </div>
        <dl className="grid gap-2.5 text-base">
          <Row label="희망 강사">
            {instructor ? (
              <Link href={`/instructors/${instructor.id}?${query}`} className="font-bold underline-offset-2 hover:underline">
                {instructor.nickname} ({labelOf(COUNTRIES, instructor.nationality)})
              </Link>
            ) : (
              "아시안허브가 추천해 주세요"
            )}
          </Row>
          <Row label="분야">{answers.fields.map((f) => labelOf(FIELDS, f)).join(", ")}</Row>
          <Row label="국가">{labelOf(COUNTRIES, answers.country)}</Row>
          <Row label="대상">{answers.targets.map((t) => labelOf(TARGETS, t)).join(", ")}</Row>
          <Row label="인원">{labelOf(HEADCOUNT_RANGES, answers.headcount)}</Row>
          <Row label="장소">{[labelOf(REGIONS, answers.region), answers.address].filter(Boolean).join(" · ")}</Row>
          <Row label="일시">{schedule}</Row>
          <Row label="수업 형태">{labelOf(CLASS_FORMATS, answers.format)}</Row>
          <Row label="강사료">
            {labelOf(BUDGET_RANGES, answers.budget)}
            {answers.material && " (재료비 포함)"}
          </Row>
        </dl>
      </Card>

      {/* 폼을 만든 시각을 서버가 적어 준다. 이 화면은 주소(searchParams)를 읽어서 요청마다 새로 그려진다. */}
      <RequestForm answersQuery={query} instructorId={instructor?.id ?? null} startedAt={formStartedAt()} />
    </>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[5.5rem_1fr] gap-3">
      <dt className="text-sm font-bold text-ink-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
