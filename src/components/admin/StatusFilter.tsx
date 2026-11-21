// 상태별로 걸러 보기: 전체 / 접수 / 연락 완료 / 매칭 완료 / 반려 (강의 요청·지원자 목록 공용)
import Link from "next/link";
import { cn } from "@/lib/cn";
import { SUBMISSION_STATUSES, type SubmissionStatus } from "@/lib/constants/options";

export function StatusFilter({
  basePath,
  current,
  counts,
  extraQuery,
}: {
  basePath: string;
  current: SubmissionStatus | null;
  counts?: Record<SubmissionStatus | "all", number> | null;
  /** 다른 걸러 보기 조건을 유지할 때 (예: job=공고id) */
  extraQuery?: Record<string, string>;
}) {
  const items: { value: SubmissionStatus | null; label: string; count?: number }[] = [
    { value: null, label: "전체", count: counts?.all },
    ...SUBMISSION_STATUSES.map((s) => ({ value: s.value, label: s.label, count: counts?.[s.value] })),
  ];

  const hrefFor = (status: SubmissionStatus | null) => {
    const params = new URLSearchParams(extraQuery);
    if (status) params.set("status", status);
    const query = params.toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  return (
    <nav className="flex flex-wrap gap-2" aria-label="상태로 걸러 보기">
      {items.map((item) => {
        const active = current === item.value;
        return (
          <Link
            key={item.label}
            href={hrefFor(item.value)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-bold",
              active ? "bg-ink text-canvas" : "bg-surface text-ink-muted hover:text-ink",
            )}
          >
            {item.label}
            {item.count !== undefined && <span className="ml-1 font-medium opacity-70">{item.count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
