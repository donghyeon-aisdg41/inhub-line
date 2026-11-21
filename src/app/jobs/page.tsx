// 일자리 게시판: 공고 목록(넓은 화면 2열) + 분야·지역·대상 펼침 필터 (모집 중인 공고 먼저, 최신순)
// 디자인: 조원 '중간체크' 일자리 찾기 화면
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { COUNTRIES, FIELDS, REGIONS, TARGETS, labelOf } from "@/lib/constants/options";
import { formatDate } from "@/lib/dates";
import { isFiltered, listJobsForBoard, parseFilter, type BoardJob, type JobBoardFilter } from "./data";
import JobFilters from "./JobFilters";

export const metadata: Metadata = { title: "일자리 찾기" };

export default function JobsPage({ searchParams }: PageProps<"/jobs">) {
  return (
    <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-5 px-4 py-6 sm:py-8">
      <section className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-extrabold">일자리 찾기</h1>
        <p className="text-base text-ink-muted">마음에 드는 수업을 눌러서 자세히 보고 지원하세요. 회원가입은 필요 없어요.</p>
      </section>

      {/* 주소의 검색 조건(searchParams)은 접속할 때마다 달라서 Suspense 안에서 그린다 (Next.js 16) */}
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">공고를 불러오는 중…</p>}>
        {searchParams.then((params) => (
          <JobBoard filter={parseFilter(params)} />
        ))}
      </Suspense>
    </main>
  );
}

async function JobBoard({ filter }: { filter: JobBoardFilter }) {
  const jobs = await listJobsForBoard(filter);
  const filtered = isFiltered(filter);
  const openCount = jobs.filter((job) => !job.closed).length;

  return (
    <>
      {/* 조건이 바뀌면 필터도 새로 그려지도록 key 를 준다 */}
      <JobFilters key={JSON.stringify(filter)} initial={filter} />

      {jobs.length === 0 ? (
        <EmptyState filtered={filtered} />
      ) : (
        <section className="flex flex-col gap-3" aria-label="공고 목록">
          <p className="flex flex-wrap items-baseline gap-x-1.5 text-sm text-ink-muted">
            모집 중 <strong className="text-ink">{openCount}</strong>개
            {jobs.length > openCount && <span>· 마감 {jobs.length - openCount}개</span>}
            <span className="ml-auto text-xs">모집 중 먼저 · 최신순</span>
          </p>
          <ul className="grid gap-4 md:grid-cols-2">
            {jobs.map((job) => (
              <li key={job.id} className="min-w-0">
                <JobCard job={job} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function deadlineText(job: BoardJob) {
  if (job.closed) return "마감";
  if (job.daysLeft === null) return "모집 중";
  return job.daysLeft === 0 ? "오늘 마감" : `마감 D-${job.daysLeft}`;
}

function JobCard({ job }: { job: BoardJob }) {
  const when = [formatDate(job.event_date), job.event_time].filter(Boolean).join(" ") || "일정 협의";
  const where = [job.region && labelOf(REGIONS, job.region), job.place].filter(Boolean).join(" ");

  return (
    <Link
      href={`/jobs/${job.id}`}
      className={cn(
        "flex h-full min-h-[210px] flex-col gap-3 rounded-xl border border-line bg-surface p-5 transition-colors sm:min-h-[224px] sm:p-6",
        job.closed ? "opacity-60" : "hover:border-brand",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-[13px] text-ink-muted [overflow-wrap:anywhere]">
          {job.fields.map((f) => labelOf(FIELDS, f)).join(" · ")}
        </span>
        <span
          className={cn(
            "shrink-0 text-xs font-bold",
            job.closed ? "text-ink-muted" : job.daysLeft !== null && job.daysLeft <= 3 ? "text-accent" : "text-brand",
          )}
        >
          {deadlineText(job)}
        </span>
      </div>

      <p className="text-lg leading-normal font-bold [overflow-wrap:anywhere] sm:text-[19px]">{job.title}</p>

      <div className="flex flex-col gap-0.5 text-[13px] leading-relaxed text-ink-muted">
        <span>{when}</span>
        {where && <span>{where}</span>}
      </div>

      <div className="mt-auto flex flex-wrap justify-between gap-x-4 gap-y-1.5 border-t border-line pt-3 text-[13px]">
        <span className="font-semibold">{job.pay || "보수 협의"}</span>
        <span className="text-ink-muted">
          {[job.country ? labelOf(COUNTRIES, job.country) : "국가 무관", job.targets.map((t) => labelOf(TARGETS, t)).join(", ")]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>
    </Link>
  );
}

function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center">
      <p className="text-lg font-bold">{filtered ? "조건에 맞는 공고가 없어요." : "아직 올라온 공고가 없어요."}</p>
      <p className="text-base text-ink-muted">
        {filtered ? "조건을 바꾸거나 전체 공고를 확인해 보세요." : "새 공고가 올라오면 이곳에서 볼 수 있어요."}
      </p>
      {filtered && (
        <ButtonLink href="/jobs" variant="secondary" size="lg">
          전체 공고 보기
        </ButtonLink>
      )}
    </div>
  );
}
