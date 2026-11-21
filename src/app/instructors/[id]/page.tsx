// 강사 상세: 이름, 한 문장 소개, 키워드 태그, 국적, 경력, 자격증, 전문 분야, 수업 방식, 대상, 수업 가능 지역
// 추천 결과에서 들어오면 주소에 질문 답변이 붙어 있고, '이 강사에게 요청하기'로 강의 요청 폼에 그대로 넘긴다.
import { nameInitial } from "@/lib/initial";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { CLASS_FORMATS, COUNTRIES, FIELDS, REGIONS, TARGETS, labelOf, type Option } from "@/lib/constants/options";
import { getPublicInstructor } from "@/lib/data/public-instructors";
import { ActivityCard } from "@/components/activity/ActivityCard";
import { listPublicActivities } from "@/lib/data/activities";
import { answersToQuery, isComplete, parseAnswers } from "@/lib/find-answers";
import { photoUrl } from "@/lib/photos";

export const metadata: Metadata = { title: "강사 소개" };

export default function InstructorPage({ params, searchParams }: PageProps<"/instructors/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-8">
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">강사 정보를 불러오는 중…</p>}>
        {Promise.all([params, searchParams]).then(([{ id }, query]) => (
          <InstructorDetail id={id} query={query} />
        ))}
      </Suspense>
    </main>
  );
}

async function InstructorDetail({ id, query }: { id: string; query: Record<string, string | string[] | undefined> }) {
  const [instructor, activities] = await Promise.all([getPublicInstructor(id), listPublicActivities(id)]);
  if (!instructor) notFound();

  const answers = parseAnswers(query);
  const answerQuery = answersToQuery(answers);
  const fromFind = isComplete(answers);
  const requestHref = `/request?instructor=${instructor.id}${answerQuery ? `&${answerQuery}` : ""}`;
  const src = photoUrl(instructor.photo_path);
  const labels = (options: readonly Option[], values: string[]) => values.map((v) => labelOf(options, v));

  return (
    <>
      {fromFind && (
        <Link href={`/find/result?${answerQuery}`} className="w-fit text-sm text-ink-muted hover:underline">
          ← 추천 강사 목록
        </Link>
      )}

      <section className="flex flex-col items-center gap-4 text-center">
        <div className="relative size-36 overflow-hidden rounded-3xl bg-canvas">
          {src ? (
            <Image src={src} alt={`${instructor.nickname} 강사 사진`} fill sizes="144px" className="object-cover" priority />
          ) : (
            <span className="flex size-full items-center justify-center text-5xl font-bold text-ink-muted">
              {nameInitial(instructor.nickname)}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">{instructor.nickname}</h1>
          <p className="text-base font-medium text-brand">{labelOf(COUNTRIES, instructor.nationality)}</p>
        </div>
        {instructor.intro && <p className="max-w-prose text-lg">{instructor.intro}</p>}
        {instructor.keywords.length > 0 && (
          <div className="flex flex-wrap justify-center gap-1.5" aria-label="키워드">
            {instructor.keywords.map((k) => (
              <Tag key={k} tone="accent">
                #{k}
              </Tag>
            ))}
          </div>
        )}
      </section>

      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">수업 정보</h2>
        <dl className="grid gap-4">
          <TagRow label="전문 분야" values={labels(FIELDS, instructor.fields)} />
          <TagRow label="수업 방식" values={labels(CLASS_FORMATS, instructor.class_formats)} />
          <TagRow label="수업 대상" values={labels(TARGETS, instructor.targets)} />
          <TagRow label="수업 가능 지역" values={labels(REGIONS, instructor.regions)} />
        </dl>
      </Card>

      {(instructor.career || instructor.certificates) && (
        <Card className="flex flex-col gap-4">
          <h2 className="text-lg font-bold">경력</h2>
          <dl className="grid gap-4">
            {instructor.career && (
              <TextRow label="활동 경력">
                <span className="whitespace-pre-line">{instructor.career}</span>
              </TextRow>
            )}
            {instructor.certificates && (
              <TextRow label="자격증">
                <span className="whitespace-pre-line">{instructor.certificates}</span>
              </TextRow>
            )}
          </dl>
        </Card>
      )}

      {activities.length > 0 && (
        <section className="flex flex-col gap-4" aria-labelledby="activities-title">
          <div className="flex items-end justify-between gap-2">
            <h2 id="activities-title" className="text-lg font-bold">
              수업 현장 <span className="text-ink-muted">{activities.length}</span>
            </h2>
            <Link href="/activities" className="text-sm text-ink-muted hover:underline">
              다른 강사 현장 보기 →
            </Link>
          </div>
          <ul className="flex flex-col gap-8">
            {activities.map((a) => (
              <li key={a.id}>
                <ActivityCard activity={a} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="sticky bottom-4 flex flex-col gap-2">
        <ButtonLink href={fromFind ? requestHref : `/find`} size="lg" full className="shadow-lg">
          {fromFind ? "이 강사에게 강의 요청하기" : "맞춤 질문에 답하고 요청하기"}
        </ButtonLink>
      </div>
      {!fromFind && (
        <p className="-mt-3 text-center text-sm text-ink-muted">
          수업 정보(분야, 일시, 인원 등)를 먼저 알려 주시면 아시안허브가 빠르게 확인할 수 있어요.
        </p>
      )}
    </>
  );
}

function TagRow({ label, values }: { label: string; values: string[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      <dt className="text-sm font-bold text-ink-muted">{label}</dt>
      <dd className="flex flex-wrap gap-1.5">
        {values.length > 0 ? values.map((v) => <Tag key={v} tone="brand">{v}</Tag>) : <span className="text-ink-muted">–</span>}
      </dd>
    </div>
  );
}

function TextRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-sm font-bold text-ink-muted">{label}</dt>
      <dd className="text-base">{children}</dd>
    </div>
  );
}
