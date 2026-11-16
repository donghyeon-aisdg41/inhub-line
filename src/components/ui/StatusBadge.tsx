import { SUBMISSION_STATUSES, labelOf, type SubmissionStatus } from "@/lib/constants/options";
import { cn } from "@/lib/cn";

const STYLES: Record<SubmissionStatus, string> = {
  received: "bg-accent-soft text-accent",
  contacted: "bg-blue-50 text-blue-700",
  matched: "bg-brand-soft text-brand-strong",
  rejected: "bg-canvas text-ink-muted",
};

/** 요청·지원 상태 표시: 접수 / 연락 완료 / 매칭 완료 / 반려 */
export function StatusBadge({ status }: { status: SubmissionStatus }) {
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-sm font-bold", STYLES[status])}>
      {labelOf(SUBMISSION_STATUSES, status)}
    </span>
  );
}
