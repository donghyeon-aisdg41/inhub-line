// 공고 상세: 수업 정보 전체 + 큰 '지원하기' 버튼 (마감된 공고는 지원 버튼 대신 안내)
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { KakaoContact } from "@/components/layout/KakaoContact";
import { KoreanContentNote } from "@/components/layout/KoreanContentNote";
import { ButtonLink } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import { INTL_LOCALE, fmt, optionName, optionNames } from "@/i18n/config";
import Link from "@/i18n/Link";
import type { Messages } from "@/i18n/messages/ko";
import { getI18n } from "@/i18n/server";
import { rich } from "@/i18n/rich";
import { SITE_CONTACT } from "@/lib/constants/site";
import { formatDate } from "@/lib/dates";
import { getJobForBoard, type BoardJob } from "../data";
import { DeadlineBadge } from "../DeadlineBadge";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.jobs.detail.metaTitle };
}

export default async function JobDetailPage({ params }: PageProps<"/[lang]/jobs/[id]">) {
  const { m } = await getI18n();
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-8">
      <Link href="/jobs" className="text-base font-medium text-ink-muted hover:text-ink">
        {m.jobs.detail.back}
      </Link>

      {/* 주소의 공고 번호(params)를 읽으므로 Suspense 안에서 그린다 (Next.js 16) */}
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">{m.jobs.loading}</p>}>
        {params.then(({ id }) => (
          <JobDetail id={id} />
        ))}
      </Suspense>
    </main>
  );
}

async function JobDetail({ id }: { id: string }) {
  const [{ locale, m }, job] = await Promise.all([getI18n(), getJobForBoard(id)]);
  if (!job) notFound();

  const t = m.jobs.detail;
  const o = m.options;
  const date = (d: string | null) => formatDate(d, INTL_LOCALE[locale]);
  const rows: { label: string; value: ReactNode; korean?: boolean }[] = [
    { label: t.region, value: optionName(o.regions, job.region) || null },
    { label: t.place, value: job.place, korean: true },
    { label: t.date, value: date(job.event_date) || t.dateTbd },
    { label: t.time, value: job.event_time, korean: true },
    { label: t.pay, value: job.pay, korean: true },
    { label: t.headcount, value: job.headcount ? fmt(t.headcountValue, { n: job.headcount }) : null },
    { label: t.country, value: job.country ? optionName(o.countries, job.country) : m.jobs.anyCountry },
    { label: t.target, value: optionNames(o.targets, job.targets) },
    { label: t.deadline, value: job.deadline ? date(job.deadline) : t.untilFilled },
  ];

  return (
    <>
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <DeadlineBadge job={job} />
          {job.fields.map((field) => (
            <Tag key={field} tone="brand">
              {optionName(o.fields, field)}
            </Tag>
          ))}
        </div>
        <h1 className="text-2xl leading-snug font-bold" lang="ko">
          {job.title}
        </h1>
      </section>

      <KoreanContentNote />

      <section aria-label={t.infoLabel} className="rounded-2xl border border-line bg-surface p-5">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 text-base">
          {rows
            .filter((row) => row.value)
            .map((row) => (
              <div key={row.label} className="contents">
                <dt className="font-medium text-ink-muted">{row.label}</dt>
                <dd className="font-medium break-words" lang={row.korean ? "ko" : undefined}>
                  {row.value}
                </dd>
              </div>
            ))}
        </dl>
      </section>

      {job.description && (
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-bold">{t.details}</h2>
          <p className="rounded-2xl bg-surface p-5 text-base leading-relaxed whitespace-pre-line" lang="ko">
            {job.description}
          </p>
        </section>
      )}

      {!job.closed && (
        <section className="flex flex-col gap-3 rounded-2xl bg-brand-soft p-5">
          <p className="text-base font-medium">{m.common.registeredOnly}</p>
          <KakaoContact />
        </section>
      )}

      <ApplyBox job={job} m={m} />
    </>
  );
}

/** 지원 버튼. 휴대폰에서는 화면 아래에 붙어 있어서 스크롤해도 바로 누를 수 있다. */
function ApplyBox({ job, m }: { job: BoardJob; m: Messages }) {
  const t = m.jobs.detail;
  if (job.closed) {
    return (
      <section className="flex flex-col gap-3 rounded-2xl bg-canvas p-5 text-center">
        <p className="text-lg font-bold">{t.closedTitle}</p>
        <p className="text-base text-ink-muted">{t.closedBody}</p>
        <ButtonLink href="/jobs" variant="secondary" size="lg" full>
          {t.otherJobs}
        </ButtonLink>
      </section>
    );
  }

  return (
    <section className="sticky bottom-0 -mx-4 -mb-8 flex flex-col gap-2 border-t border-line bg-canvas/95 px-4 pt-3 pb-4 backdrop-blur">
      <ButtonLink href={`/jobs/${job.id}/apply`} size="lg" full>
        {t.apply}
      </ButtonLink>
      <p className="text-center text-sm text-ink-muted">
        {rich(t.ask, {
          phone: (
            <a href={`tel:${SITE_CONTACT.phone}`} dir="ltr" className="font-bold underline">
              {SITE_CONTACT.phone}
            </a>
          ),
          channel: SITE_CONTACT.kakaoChannel,
        })}
      </p>
    </section>
  );
}
