// 일자리 공고 목록: 상태별로 걸러 보기, 마감/다시 모집 바로 바꾸기
import type { Metadata } from "next";
import Link from "next/link";
import { setJobClosed } from "./actions";
import { ButtonLink } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { cn } from "@/lib/cn";
import { COUNTRIES, REGIONS, labelOf } from "@/lib/constants/options";
import { listJobsForAdmin, type JobFilter } from "@/lib/data/jobs";
import { daysUntil, formatDate, todayInSeoul } from "@/lib/dates";

export const metadata: Metadata = { title: "공고" };

const FILTERS: { value: JobFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "open", label: "모집 중" },
  { value: "closed", label: "마감" },
  { value: "private", label: "임시 저장" },
];

export default async function AdminJobsPage({ searchParams }: PageProps<"/admin/jobs">) {
  const params = await searchParams;
  const filter = FILTERS.some((f) => f.value === params.show) ? (params.show as JobFilter) : "all";
  const saved = typeof params.saved === "string" ? params.saved : null;
  const deleted = params.deleted === "1";

  const jobs = await listJobsForAdmin(filter);
  const today = todayInSeoul();

  return (
    <main className="mx-auto flex w-full max-w-screen-lg flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">일자리 공고</h1>
        <ButtonLink href="/admin/jobs/new">+ 새 공고</ButtonLink>
      </div>

      {saved && <Notice>‘{saved}’ 공고를 저장했어요.</Notice>}
      {deleted && <Notice>공고를 삭제했어요.</Notice>}

      <nav className="flex flex-wrap gap-2" aria-label="상태로 걸러 보기">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={f.value === "all" ? "/admin/jobs" : `/admin/jobs?show=${f.value}`}
            aria-current={filter === f.value ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-bold",
              filter === f.value ? "bg-ink text-canvas" : "bg-surface text-ink-muted hover:text-ink",
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <p className="font-bold">{filter === "all" ? "아직 등록된 공고가 없어요." : "해당하는 공고가 없어요."}</p>
          {filter === "all" && <p className="mt-1 text-sm text-ink-muted">‘+ 새 공고’를 눌러 첫 공고를 올려 보세요.</p>}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {jobs.map((job) => {
            const left = job.deadline ? daysUntil(job.deadline, today) : null;
            const expired = left !== null && left < 0;
            const closed = job.is_closed || expired;
            const meta = [
              job.region && labelOf(REGIONS, job.region),
              job.country ? labelOf(COUNTRIES, job.country) : "국가 무관",
              job.event_date && `수업 ${formatDate(job.event_date)}`,
            ].filter(Boolean);

            return (
              <li key={job.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center">
                <Link href={`/admin/jobs/${job.id}`} className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill closed={closed} hidden={!job.is_public} />
                    {job.deadline && !closed && (
                      <span className={cn("text-sm font-bold", left! <= 3 ? "text-accent" : "text-ink-muted")}>
                        {left === 0 ? "오늘 마감" : `D-${left}`}
                      </span>
                    )}
                    {expired && !job.is_closed && <span className="text-sm text-ink-muted">마감일 지남</span>}
                  </div>
                  <p className="truncate text-lg font-bold">{job.title}</p>
                  <p className="text-sm text-ink-muted">{meta.join(" · ")}</p>
                </Link>

                <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <Link href={`/admin/jobs/${job.id}`} className="text-sm hover:underline">
                    지원자 <span className="font-bold">{job.applicationCount}</span>명
                    {job.newApplicationCount > 0 && (
                      <span className="ml-1 rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-on-brand">
                        새 {job.newApplicationCount}
                      </span>
                    )}
                  </Link>
                  {expired ? (
                    // 마감일이 지나 자동으로 마감된 공고: '마감하기'는 필요 없고, 다시 받으려면 마감일을 바꾼다
                    <Link
                      href={`/admin/jobs/${job.id}?tab=edit`}
                      className="rounded-lg border border-line px-3 py-1.5 text-sm font-bold text-ink-muted hover:bg-canvas hover:text-ink"
                    >
                      마감일 바꾸기
                    </Link>
                  ) : (
                    job.is_public && (
                      <form action={setJobClosed}>
                        <input type="hidden" name="id" value={job.id} />
                        <input type="hidden" name="is_closed" value={String(!job.is_closed)} />
                        <button
                          type="submit"
                          className="rounded-lg border border-line px-3 py-1.5 text-sm font-bold text-ink-muted hover:bg-canvas hover:text-ink"
                        >
                          {job.is_closed ? "다시 모집" : "마감하기"}
                        </button>
                      </form>
                    )
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Link href="/admin/applications" className="self-start text-sm font-bold text-ink-muted hover:text-ink hover:underline">
        모든 공고의 지원자 한 번에 보기 →
      </Link>
    </main>
  );
}

function StatusPill({ closed, hidden }: { closed: boolean; hidden: boolean }) {
  if (hidden)
    return <span className="rounded-full bg-canvas px-2.5 py-0.5 text-sm font-bold text-ink-muted">임시 저장</span>;
  if (closed) return <span className="rounded-full bg-canvas px-2.5 py-0.5 text-sm font-bold text-ink-muted">마감</span>;
  return <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-sm font-bold text-brand-strong">모집 중</span>;
}
