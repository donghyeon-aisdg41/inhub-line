// 공고의 모집 상태 표시: 모집 중 / 마감 D-n / 오늘 마감 / 마감 (게시판·상세 페이지에서 같이 쓴다)
import { cn } from "@/lib/cn";
import type { BoardJob } from "./data";

export function DeadlineBadge({ job }: { job: Pick<BoardJob, "closed" | "daysLeft"> }) {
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
        job.daysLeft <= 3 ? "bg-accent text-on-brand" : "bg-accent-soft text-accent",
      )}
    >
      {job.daysLeft === 0 ? "오늘 마감" : `마감 D-${job.daysLeft}`}
    </span>
  );
}
