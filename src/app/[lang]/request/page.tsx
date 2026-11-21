// 강의 요청 폼: 강사 상세에서 '이 강사에게 강의 요청하기'로 들어온다.
//   맞춤 질문을 거쳐 왔으면 답변이 자동으로 넘어오고, 질문 없이 바로 왔으면(바로 요청) 수업 정보를 아는 만큼만 적는다.
import type { Metadata } from "next";
import Image from "next/image";
import { Suspense, type ReactNode } from "react";
import RequestForm from "./RequestForm";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { INTL_LOCALE, fmt, optionName, optionNames } from "@/i18n/config";
import Link from "@/i18n/Link";
import { getI18n } from "@/i18n/server";
import { getPublicInstructor } from "@/lib/data/public-instructors";
import { formatDate } from "@/lib/dates";
import { answersToQuery, isComplete, parseAnswers, type FindAnswers } from "@/lib/find-answers";
import { formStartedAt } from "@/lib/spam-fields";
import { nameInitial } from "@/lib/initial";
import { photoUrl } from "@/lib/photos";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.request.metaTitle };
}

export default async function RequestPage({ searchParams }: PageProps<"/[lang]/request">) {
  const { m } = await getI18n();
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-8">
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">{m.request.loading}</p>}>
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
  const { locale, m } = await getI18n();
  const t = m.request;
  const o = m.options;
  const query = answersToQuery(answers);
  const date = (d: string) => formatDate(d, INTL_LOCALE[locale]);

  if (!isComplete(answers)) {
    // 바로 요청: 강사 상세에서 질문 없이 왔을 때
    const direct = instructorId ? await getPublicInstructor(instructorId) : null;
    if (direct) {
      const src = photoUrl(direct.photo_path);
      return (
        <>
          <section className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold">{t.title}</h1>
            <p className="text-base text-ink-muted">{fmt(t.direct.intro, { name: direct.nickname })}</p>
          </section>
          <Link
            href={`/instructors/${direct.id}`}
            className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 hover:border-brand"
          >
            <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-raised">
              {src ? (
                <Image src={src} alt="" fill sizes="56px" className="object-cover" />
              ) : (
                <span className="flex size-full items-center justify-center text-xl font-bold text-ink-muted">
                  {nameInitial(direct.nickname)}
                </span>
              )}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-sm text-ink-muted">{t.rows.instructor}</span>
              <span className="truncate font-bold">
                {direct.nickname} ({optionName(o.countries, direct.nationality)})
              </span>
            </span>
          </Link>
          <RequestForm answersQuery="" instructorId={direct.id} startedAt={formStartedAt()} direct />
        </>
      );
    }
    return (
      <Card className="flex flex-col items-start gap-4">
        <h1 className="text-xl font-bold">{t.incompleteTitle}</h1>
        <p className="text-ink-muted">{t.incompleteBody}</p>
        <ButtonLink href="/find" size="lg">
          {t.incompleteCta}
        </ButtonLink>
      </Card>
    );
  }

  const instructor = instructorId ? await getPublicInstructor(instructorId) : null;
  const schedule = answers.flexible
    ? answers.date
      ? fmt(t.flexibleWithDate, { date: date(answers.date) })
      : t.flexible
    : [answers.date && date(answers.date), answers.time].filter(Boolean).join(" ");

  return (
    <>
      <section className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <p className="text-base text-ink-muted">{t.intro}</p>
      </section>

      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold">{t.summary}</h2>
          <Link href={`/find?${query}`} className="text-sm font-bold text-brand hover:underline">
            {t.edit}
          </Link>
        </div>
        <dl className="grid gap-2.5 text-base">
          <Row label={t.rows.instructor}>
            {instructor ? (
              <Link href={`/instructors/${instructor.id}?${query}`} className="font-bold underline-offset-2 hover:underline">
                {instructor.nickname} ({optionName(o.countries, instructor.nationality)})
              </Link>
            ) : (
              t.recommendMe
            )}
          </Row>
          <Row label={t.rows.field}>{optionNames(o.fields, answers.fields)}</Row>
          <Row label={t.rows.country}>{optionName(o.countries, answers.country)}</Row>
          <Row label={t.rows.target}>{optionNames(o.targets, answers.targets)}</Row>
          <Row label={t.rows.headcount}>{optionName(o.headcount, answers.headcount)}</Row>
          <Row label={t.rows.place}>{[optionName(o.regions, answers.region), answers.address].filter(Boolean).join(" · ")}</Row>
          <Row label={t.rows.schedule}>{schedule}</Row>
          <Row label={t.rows.format}>{optionName(o.formats, answers.format)}</Row>
          <Row label={t.rows.budget}>
            {optionName(o.budgets, answers.budget)}
            {answers.material && t.materialIncluded}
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
