// 상태별로 걸러 보기: 전체 / 접수 / 연락 완료 / 매칭 완료 / 반려 (기관 요청·강사 지원 목록 공용)
import { FilterChips, hrefWith } from "@/components/admin/FilterChips";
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
  /** 다른 걸러 보기 조건을 유지할 때 (예: job=공고id, q=검색어) */
  extraQuery?: Record<string, string | null>;
}) {
  const items: { value: SubmissionStatus | null; label: string; count?: number }[] = [
    { value: null, label: "전체", count: counts?.all },
    ...SUBMISSION_STATUSES.map((s) => ({ value: s.value, label: s.label, count: counts?.[s.value] })),
  ];

  return (
    <FilterChips
      label="상태로 걸러 보기"
      chips={items.map((item) => ({
        label: item.label,
        count: item.count,
        active: current === item.value,
        href: hrefWith(basePath, extraQuery ?? {}, { status: item.value }),
      }))}
    />
  );
}
