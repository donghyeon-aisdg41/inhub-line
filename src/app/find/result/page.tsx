// 추천 결과: 답변과 강사 프로필을 비교해서 맞는 강사를 위에서부터 보여준다.
// 맞는 강사가 0명이면 조건을 완화한 추천과 문의 방법(오픈채팅, 연락처)을 안내한다.
import { nameInitial } from "@/lib/initial";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { SITE_CONTACT } from "@/lib/constants/site";
import { CLASS_FORMATS, COUNTRIES, FIELDS, REGIONS, TARGETS, labelOf } from "@/lib/constants/options";
import { listPublicInstructors, type PublicInstructor } from "@/lib/data/public-instructors";
import { answersToQuery, isComplete, parseAnswers, type FindAnswers } from "@/lib/find-answers";
import { photoUrl } from "@/lib/photos";
import { recommend, type Match } from "@/lib/recommend";

export const metadata: Metadata = { title: "추천 강사" };

export default function FindResultPage({ searchParams }: PageProps<"/find/result">) {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-8">
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">맞는 강사를 찾는 중…</p>}>
        {searchParams.then((params) => (
          <Result answers={parseAnswers(params)} />
        ))}
      </Suspense>
    </main>
  );
}

async function Result({ answers }: { answers: FindAnswers }) {
  const query = answersToQuery(answers);

  if (!isComplete(answers)) {
    return (
      <Card className="flex flex-col items-start gap-4">
        <h1 className="text-xl font-bold">질문에 먼저 답해 주세요</h1>
        <p className="text-ink-muted">8가지 질문에 답하면 맞는 강사를 추천해 드려요.</p>
        <ButtonLink href={query ? `/find?${query}` : "/find"} size="lg">
          질문에 답하러 가기
        </ButtonLink>
      </Card>
    );
  }

  const instructors = await listPublicInstructors();
  const { matches, relaxed } = recommend(
    {
      fields: answers.fields,
      country: answers.country,
      targets: answers.targets,
      region: answers.region,
      classFormat: answers.format,
    },
    instructors,
  );

  const countryLabel = labelOf(COUNTRIES, answers.country);

  return (
    <>
      <section className="flex flex-col gap-2">
        <h1 className="text-2xl leading-snug font-bold">
          {relaxed ? "딱 맞는 강사를 찾지 못했어요" : `${countryLabel} 강사 ${matches.length}명을 찾았어요`}
        </h1>
        <p className="text-base text-ink-muted">
          {answers.fields.map((f) => labelOf(FIELDS, f)).join(", ")} · {answers.targets.map((t) => labelOf(TARGETS, t)).join(", ")} ·{" "}
          {labelOf(REGIONS, answers.region)}
        </p>
        <Link href={`/find?${query}`} className="w-fit text-sm font-bold text-brand hover:underline">
          답변 고치기
        </Link>
      </section>

      {relaxed && (
        <Card className="flex flex-col gap-3 border-accent bg-accent-soft">
          <p className="font-bold text-ink">
            조건을 조금 넓혀서 {matches.length > 0 ? "비슷한 강사를 보여드려요." : "찾아봤지만 아직 등록된 강사가 없어요."}
          </p>
          <p className="text-sm text-ink">
            아시안허브에 문의하시면 조건에 맞는 강사를 직접 찾아 드려요.
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={SITE_CONTACT.openChatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-xl bg-[#FEE500] px-4 font-bold text-[#191919]"
            >
              오픈채팅으로 문의하기
            </a>
            <a
              href={`tel:${SITE_CONTACT.phone}`}
              className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-4 font-bold text-ink"
            >
              전화 {SITE_CONTACT.phone}
            </a>
          </div>
        </Card>
      )}

      {matches.length > 0 && (
        <ul className="flex flex-col gap-3">
          {matches.map((m) => (
            <li key={m.instructor.id}>
              <InstructorCard match={m} query={query} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function InstructorCard({ match, query }: { match: Match<PublicInstructor>; query: string }) {
  const { instructor: i, matched } = match;
  const src = photoUrl(i.photo_path);
  const reasons = [
    matched.country && `${labelOf(COUNTRIES, i.nationality)} 출신`,
    ...matched.fields.map((f) => labelOf(FIELDS, f)),
    ...matched.targets.map((t) => labelOf(TARGETS, t)),
    matched.classFormat && i.class_formats.length > 0 && "원하는 수업 형태",
    matched.region && "수업 가능 지역",
  ].filter(Boolean) as string[];

  return (
    <Link
      href={`/instructors/${i.id}?${query}`}
      className="flex gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm transition-colors hover:border-brand"
    >
      <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-canvas">
        {src ? (
          <Image src={src} alt={`${i.nickname} 강사 사진`} fill sizes="80px" className="object-cover" />
        ) : (
          <span className="flex size-full items-center justify-center text-2xl font-bold text-ink-muted">
            {nameInitial(i.nickname)}
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-bold">{i.nickname}</span>
          <span className="text-sm text-ink-muted">{labelOf(COUNTRIES, i.nationality)}</span>
        </p>
        {i.intro && <p className="line-clamp-2 text-sm text-ink">{i.intro}</p>}
        {reasons.length > 0 && (
          <div className="flex flex-wrap gap-1" aria-label="맞는 조건">
            {reasons.map((r) => (
              <Tag key={r} tone="brand" className="px-2 py-0.5 text-xs">
                ✓ {r}
              </Tag>
            ))}
          </div>
        )}
        {i.class_formats.length > 0 && (
          <p className="text-xs text-ink-muted">수업 방식: {i.class_formats.map((c) => labelOf(CLASS_FORMATS, c)).join(", ")}</p>
        )}
      </div>
    </Link>
  );
}
