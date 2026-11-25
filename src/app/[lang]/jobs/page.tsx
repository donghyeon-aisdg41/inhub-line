// 일자리 게시판: 공고 목록(넓은 화면 2열) + 분야·지역·대상 펼침 필터 (모집 중인 공고 먼저, 최신순)
// 디자인: 조원 '중간체크' 일자리 찾기 화면
import type { Metadata } from "next";
import { Suspense } from "react";
import { KoreanContentNote } from "@/components/layout/KoreanContentNote";
import { ButtonLink } from "@/components/ui/Button";
import { INTL_LOCALE, fmt, optionName, optionNames } from "@/i18n/config";
import Link from "@/i18n/Link";
import type { Messages } from "@/i18n/messages/ko";
import { getI18n } from "@/i18n/server";
import { rich } from "@/i18n/rich";
import { placeWithRegion } from "@/lib/region";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { isFiltered, listJobsForBoard, parseFilter, type BoardJob, type JobBoardFilter } from "./data";
import JobFilters from "./JobFilters";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.jobs.metaTitle };
}

export default async function JobsPage({ searchParams }: PageProps<"/[lang]/jobs">) {
  const { m } = await getI18n();
  return (
    <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-5 px-4 py-6 sm:py-8">
      <section className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-extrabold">{m.jobs.title}</h1>
        <p className="text-base text-ink-muted">{m.jobs.intro}</p>
        <p className="text-sm text-ink-muted">{m.common.registeredOnly}</p>
      </section>

      {/* 주소의 검색 조건(searchParams)은 접속할 때마다 달라서 Suspense 안에서 그린다 (Next.js 16) */}
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">{m.jobs.loading}</p>}>
        {searchParams.then((params) => (
          <JobBoard filter={parseFilter(params)} />
        ))}
      </Suspense>
    </main>
  );
}

async function JobBoard({ filter }: { filter: JobBoardFilter }) {
  const [{ locale, m }, jobs] = await Promise.all([getI18n(), listJobsForBoard(filter)]);
  const t = m.jobs;
  const filtered = isFiltered(filter);
  const openCount = jobs.filter((job) => !job.closed).length;

  return (
    <>
      {/* 조건이 바뀌면 필터도 새로 그려지도록 key 를 준다 */}
      <JobFilters key={JSON.stringify(filter)} initial={filter} />

      {jobs.length === 0 ? (
        <EmptyState filtered={filtered} m={m} />
      ) : (
        <section className="flex flex-col gap-3" aria-label={t.listLabel}>
          <p className="flex flex-wrap items-baseline gap-x-1.5 text-sm text-ink-muted">
            {rich(t.openCount, { n: <strong className="text-ink">{openCount}</strong> })}
            {jobs.length > openCount && <span>{fmt(t.closedCount, { n: jobs.length - openCount })}</span>}
            <span className="ms-auto text-xs">{t.sortNote}</span>
          </p>
          <KoreanContentNote />
          <ul className="grid gap-4 md:grid-cols-2">
            {jobs.map((job) => (
              <li key={job.id} className="min-w-0">
                <JobCard job={job} m={m} intlLocale={INTL_LOCALE[locale]} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function deadlineText(job: BoardJob, t: Messages["jobs"]) {
  if (job.closed) return t.closed;
  if (job.daysLeft === null) return t.open;
  return job.daysLeft === 0 ? t.closesToday : fmt(t.daysLeft, { n: job.daysLeft });
}

function JobCard({ job, m, intlLocale }: { job: BoardJob; m: Messages; intlLocale: string }) {
  const t = m.jobs;
  const o = m.options;
  const when = [formatDate(job.event_date, intlLocale), job.event_time].filter(Boolean).join(" ") || t.scheduleTbd;
  // 장소에 시·도가 이미 있으면 지역 이름을 또 붙이지 않는다 ('서울 서울 마포구' 방지)
  const where = placeWithRegion(optionName(o.regions, job.region), job.place);

  return (
    <Link
      href={`/jobs/${job.id}`}
      className={cn(
        "flex h-full min-h-[210px] flex-col gap-3 rounded-xl border border-line bg-surface p-5 transition-colors sm:min-h-[224px] sm:p-6",
        job.closed ? "opacity-60" : "hover:border-brand hover:bg-[#fff8f5]",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-[13px] text-ink-muted [overflow-wrap:anywhere]">{optionNames(o.fields, job.fields, " · ")}</span>
        <span
          className={cn(
            "shrink-0 text-xs font-bold",
            job.closed ? "text-ink-muted" : job.daysLeft !== null && job.daysLeft <= 3 ? "text-accent" : "text-brand",
          )}
        >
          {deadlineText(job, t)}
        </span>
      </div>

      <p className="text-lg leading-normal font-bold [overflow-wrap:anywhere] sm:text-[19px]" lang="ko">
        {job.title}
      </p>

      <div className="flex flex-col gap-0.5 text-[13px] leading-relaxed text-ink-muted">
        <span>{when}</span>
        {where && <span>{where}</span>}
      </div>

      <div className="mt-auto flex flex-wrap justify-between gap-x-4 gap-y-1.5 border-t border-line pt-3 text-[13px]">
        <span className="font-semibold">{job.pay || t.payTbd}</span>
        <span className="text-ink-muted">
          {[job.country ? optionName(o.countries, job.country) : t.anyCountry, optionNames(o.targets, job.targets)]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>
    </Link>
  );
}

function EmptyState({ filtered, m }: { filtered: boolean; m: Messages }) {
  const t = m.jobs;
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center">
      <p className="text-lg font-bold">{filtered ? t.emptyFiltered : t.empty}</p>
      <p className="text-base text-ink-muted">{filtered ? t.emptyFilteredSub : t.emptySub}</p>
      {filtered && (
        <ButtonLink href="/jobs" variant="secondary" size="lg">
          {t.seeAll}
        </ButtonLink>
      )}
    </div>
  );
}
