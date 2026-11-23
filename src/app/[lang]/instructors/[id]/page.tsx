// 강사 상세: 이름, 한 문장 소개, 키워드 태그, 국적, 경력, 자격증, 전문 분야, 수업 방식, 대상, 수업 가능 지역, 수업 현장
// 추천 결과에서 들어오면 주소에 질문 답변이 붙어 있고, '이 강사에게 요청하기'로 강의 요청 폼에 그대로 넘긴다.
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { ActivityCard } from "@/components/activity/ActivityCard";
import { KoreanContentNote } from "@/components/layout/KoreanContentNote";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { fmt, optionName } from "@/i18n/config";
import Link from "@/i18n/Link";
import { getI18n } from "@/i18n/server";
import { localize, localizeAll } from "@/lib/localize";
import { listPublicActivities } from "@/lib/data/activities";
import { getPublicInstructor } from "@/lib/data/public-instructors";
import { answersToQuery, isComplete, parseAnswers } from "@/lib/find-answers";
import { nameInitial } from "@/lib/initial";
import { photoUrl } from "@/lib/photos";
import ShareProfile from "./ShareProfile";

export async function generateMetadata({ params }: PageProps<"/[lang]/instructors/[id]">): Promise<Metadata> {
  const [{ locale, m }, { id }] = await Promise.all([getI18n(), params]);
  const found = await getPublicInstructor(id);
  const instructor = found && localize(found, locale);
  if (!instructor) return { title: m.instructor.metaTitle };
  // 카카오톡 등에 링크를 보내면 강사 이름·소개와 프로필 카드(opengraph-image)가 보인다
  return { title: instructor.nickname, description: instructor.intro ?? m.instructor.metaTitle };
}

export default async function InstructorPage({ params, searchParams }: PageProps<"/[lang]/instructors/[id]">) {
  const { m } = await getI18n();
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-8">
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">{m.instructor.loading}</p>}>
        {Promise.all([params, searchParams]).then(([{ id }, query]) => (
          <InstructorDetail id={id} query={query} />
        ))}
      </Suspense>
    </main>
  );
}

async function InstructorDetail({ id, query }: { id: string; query: Record<string, string | string[] | undefined> }) {
  const [{ locale, m }, found, rows] = await Promise.all([getI18n(), getPublicInstructor(id), listPublicActivities(id)]);
  if (!found) notFound();
  // 관리자가 쓴 글은 자동 번역본으로
  const instructor = localize(found, locale);
  const activities = localizeAll(rows, locale);

  const t = m.instructor;
  const o = m.options;
  const answers = parseAnswers(query);
  const answerQuery = answersToQuery(answers);
  const fromFind = isComplete(answers);
  const requestHref = `/request?instructor=${instructor.id}${answerQuery ? `&${answerQuery}` : ""}`;
  const src = photoUrl(instructor.photo_path);
  const names = (labels: Record<string, string>, values: string[]) => values.map((v) => optionName(labels, v));

  return (
    <>
      {fromFind && (
        <Link href={`/find/result?${answerQuery}`} className="w-fit text-sm text-ink-muted hover:underline">
          {t.backToResults}
        </Link>
      )}

      <section className="flex flex-col items-center gap-4 text-center">
        <div className="relative size-36 overflow-hidden rounded-3xl bg-canvas">
          {src ? (
            <Image
              src={src}
              alt={fmt(m.result.photoAlt, { name: instructor.nickname })}
              fill
              sizes="144px"
              className="object-cover"
              priority
            />
          ) : (
            <span className="flex size-full items-center justify-center text-5xl font-bold text-ink-muted">
              {nameInitial(instructor.nickname)}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">{instructor.nickname}</h1>
          <p className="text-base font-medium text-brand">{optionName(o.countries, instructor.nationality)}</p>
        </div>
        {instructor.intro && (
          <p className="max-w-prose text-lg" lang="ko">
            {instructor.intro}
          </p>
        )}
        {instructor.keywords.length > 0 && (
          <div className="flex flex-wrap justify-center gap-1.5" aria-label={t.keywords} lang="ko">
            {instructor.keywords.map((k) => (
              <Tag key={k} tone="accent">
                #{k}
              </Tag>
            ))}
          </div>
        )}
        <ShareProfile instructorId={instructor.id} nickname={instructor.nickname} />
      </section>

      <KoreanContentNote />

      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">{t.classInfo}</h2>
        <dl className="grid gap-4">
          <TagRow label={t.fields} values={names(o.fields, instructor.fields)} />
          <TagRow label={t.formats} values={names(o.formats, instructor.class_formats)} />
          <TagRow label={t.targets} values={names(o.targets, instructor.targets)} />
          <TagRow label={t.regions} values={names(o.regions, instructor.regions)} />
        </dl>
      </Card>

      {(instructor.career || instructor.certificates) && (
        <Card className="flex flex-col gap-4">
          <h2 className="text-lg font-bold">{t.career}</h2>
          <dl className="grid gap-4" lang="ko">
            {instructor.career && (
              <TextRow label={t.careerItem}>
                <span className="whitespace-pre-line">{instructor.career}</span>
              </TextRow>
            )}
            {instructor.certificates && (
              <TextRow label={t.certificates}>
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
              {t.activities} <span className="text-ink-muted">{activities.length}</span>
            </h2>
            <Link href="/activities" className="text-sm text-ink-muted hover:underline">
              {t.otherActivities}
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
        {/* 맞춤 질문을 거쳐 왔으면 답변을 들고, 아니면 질문 없이 바로 요청서로 */}
        <ButtonLink href={requestHref} size="lg" full className="shadow-lg">
          {t.requestThis}
        </ButtonLink>
      </div>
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
