// 목록에서 상태를 바꾼 뒤 보이는 안내 + '되돌리기' 버튼
import { Notice } from "@/components/ui/Notice";
import { SUBMISSION_STATUSES, labelOf, type SubmissionStatus } from "@/lib/constants/options";
import { isUuid, parseStatus } from "@/lib/validation";

export function UndoStatusNotice({
  action,
  changedId,
  from,
  to,
  back,
}: {
  action: (formData: FormData) => void | Promise<void>;
  changedId: unknown;
  /** 바꾸기 전 상태 */
  from: unknown;
  /** 바꾼 뒤 상태 */
  to: unknown;
  /** 되돌린 뒤 돌아올 주소 */
  back: string;
}) {
  const prev = parseStatus(from);
  const next = parseStatus(to);
  if (!isUuid(changedId) || !prev || !next) return null;
  const label = (s: SubmissionStatus) => labelOf(SUBMISSION_STATUSES, s);

  return (
    <Notice>
      <span className="flex flex-wrap items-center justify-between gap-2">
        <span>
          상태를 ‘{label(prev)}’에서 ‘{label(next)}’(으)로 바꿨어요.
        </span>
        <form action={action}>
          <input type="hidden" name="id" value={changedId} />
          <input type="hidden" name="status" value={prev} />
          <input type="hidden" name="back" value={back} />
          <input type="hidden" name="undo" value="1" />
          <button type="submit" className="rounded-lg bg-surface px-3 py-1 text-sm font-bold text-ink hover:underline">
            되돌리기
          </button>
        </form>
      </span>
    </Notice>
  );
}
