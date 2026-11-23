// 관리자 메모·상태 변경 기록 목록 (최신이 위). 기관 요청·강사 지원 상세 공용.
import { formatDateTime } from "@/lib/dates";
import { cn } from "@/lib/cn";
import type { AdminNote } from "@/types/database";

export function NotesTimeline({
  notes,
  legacyMemo,
  createdAt,
}: {
  /** null 이면 기록 표가 아직 DB에 없음 */
  notes: AdminNote[] | null;
  /** 예전 방식(한 칸)으로 적어 둔 메모 */
  legacyMemo: string | null;
  /** 요청·지원이 들어온 때 (기록 맨 아래에 보여 준다) */
  createdAt: string;
}) {
  if (notes === null) {
    return (
      <p className="rounded-xl bg-accent-soft px-4 py-3 text-sm text-accent">
        메모 기록 표가 아직 DB에 없어요. Supabase SQL Editor에서 <code>supabase/admin-improve.sql</code>을 실행해 주세요.
      </p>
    );
  }

  return (
    <ol className="flex flex-col gap-3 border-l-2 border-line pl-4">
      {notes.map((n) => (
        <li key={n.id} className="flex flex-col gap-0.5">
          <span className="text-xs text-ink-muted">
            {formatDateTime(n.created_at)}
            {n.created_by && ` · ${n.created_by}`}
          </span>
          <span className={cn("whitespace-pre-line", n.kind === "status" ? "text-sm font-bold text-ink-muted" : "text-base")}>
            {n.body}
          </span>
        </li>
      ))}
      {legacyMemo && (
        <li className="flex flex-col gap-0.5">
          <span className="text-xs text-ink-muted">예전에 적은 메모</span>
          <span className="whitespace-pre-line text-base">{legacyMemo}</span>
        </li>
      )}
      <li className="flex flex-col gap-0.5">
        <span className="text-xs text-ink-muted">{formatDateTime(createdAt)}</span>
        <span className="text-sm font-bold text-ink-muted">접수됨</span>
      </li>
    </ol>
  );
}
