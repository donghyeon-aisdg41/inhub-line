// 일자리 게시판: 공고 목록 + 분야·지역·대상으로 찾기 (모집 중인 공고 먼저, 최신순)
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Select } from "@/components/ui/Field";
import { Tag } from "@/components/ui/Tag";
import { cn } from "@/lib/cn";
import { COUNTRIES, FIELDS, REGIONS, TARGETS, labelOf } from "@/lib/constants/options";
import { formatDate } from "@/lib/dates";
import { listJobsForBoard, parseFilter, type BoardJob, type JobBoardFilter } from "./data";

export const metadata: Metadata = { title: "일자리 게시판" };

export default function JobsPage({ searchParams }: PageProps<"/jobs">) {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-8">
      <section className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">일자리 게시판</h1>
        <p className="text-base text-ink-muted">
          마음에 드는 수업을 눌러서 자세히 보고 지원하세요. 회원가입은 필요 없어요.
        </p>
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
  const filtered = Boolean(filter.field || filter.region || filter.target);
  const openCount = jobs.filter((job) => !job.closed).length;

  return (
    <>
      <FilterForm filter={filtered ? filter : {}} />

      {jobs.length === 0 ? (
        <EmptyState filtered={filtered} />
      ) : (
        <section className="flex flex-col gap-3" aria-label="공고 목록">
          <p className="text-base">
            모집 중 <span className="font-bold text-brand">{openCount}</span>개
            {jobs.length > openCount && <span className="text-ink-muted"> · 마감 {jobs.length - openCount}개</span>}
          </p>
          <ul className="flex flex-col gap-3">
            {jobs.map((job) => (
              <li key={job.id}>
                <JobCard job={job} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** 분야·지역·대상 고르기. 버튼을 누르면 주소가 /jobs?field=...로 바뀌어서 목록이 다시 나온다. */
function FilterForm({ filter }: { filter: JobBoardFilter }) {
  const groups = [
    { name: "field", label: "분야", options: FIELDS, value: filter.field },
    { name: "region", label: "지역", options: REGIONS, value: filter.region },
    { name: "target", label: "대상", options: TARGETS, value: filter.target },
  ] as const;

  return (
    <form action="/jobs" className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
      <p className="text-base font-bold">원하는 조건으로 찾기</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {groups.map((group) => (
          <label key={group.name} className="flex flex-col gap-1.5">
            <span className="text-sm font-bold text-ink-muted">{group.label}</span>
            <Select name={group.name} defaultValue={group.value ?? ""}>
              <option value="">전체</option>
              {group.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </label>
        ))}
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="lg" className="flex-1">
          찾기
        </Button>
        {(filter.field || filter.region || filter.target) && (
          <ButtonLink href="/jobs" variant="ghost" size="lg">
            처음부터
          </ButtonLink>
        )}
      </div>
    </form>
  );
}

function JobCard({ job }: { job: BoardJob }) {
  const info = [
    { label: "지역", value: [job.region && labelOf(REGIONS, job.region), job.place].filter(Boolean).join(" ") },
    { label: "날짜", value: [formatDate(job.event_date), job.event_time].filter(Boolean).join(" ") || "협의" },
    { label: "보수", value: job.pay },
    { label: "국가", value: job.country ? labelOf(COUNTRIES, job.country) : "국가 무관" },
  ].filter((row) => row.value);

  return (
    <Link
      href={`/jobs/${job.id}`}
      className={cn(
        "flex flex-col gap-3 rounded-2xl border-2 bg-surface p-5 shadow-sm transition-colors",
        job.closed ? "border-line opacity-70" : "border-transparent hover:border-brand",
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <DeadlineBadge job={job} />
        {job.fields.map((field) => (
          <Tag key={field} tone="brand">
            {labelOf(FIELDS, field)}
          </Tag>
        ))}
      </div>

      <p className="text-xl leading-snug font-bold">{job.title}</p>

      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-base">
        {info.map((row) => (
          <div key={row.label} className="contents">
            <dt className="text-ink-muted">{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>

      {job.targets.length > 0 && (
        <p className="text-sm text-ink-muted">대상: {job.targets.map((t) => labelOf(TARGETS, t)).join(", ")}</p>
      )}

      <span className={cn("mt-1 text-lg font-bold", job.closed ? "text-ink-muted" : "text-brand")}>
        {job.closed ? "마감된 공고예요" : "자세히 보기 →"}
      </span>
    </Link>
  );
}

function DeadlineBadge({ job }: { job: BoardJob }) {
  if (job.closed) {
    return <span className="rounded-full bg-canvas px-3 py-1 text-sm font-bold text-ink-muted">마감</span>;
  }
  if (job.daysLeft === null) {
    return <span className="rounded-full bg-brand-soft px-3 py-1 text-sm font-bold text-brand-strong">모집 중</span>;
  }
  return (
    <span
      className={cn(
        "rounded-full px-3 py-1 text-sm font-bold",
        job.daysLeft <= 3 ? "bg-accent text-white" : "bg-accent-soft text-accent",
      )}
    >
      {job.daysLeft === 0 ? "오늘 마감" : `마감 D-${job.daysLeft}`}
    </span>
  );
}

function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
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
