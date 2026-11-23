// 상태 바꾸기 버튼 4개. 누르면 바로 저장된다 (따로 '저장'을 누를 필요 없음).
// 강의 요청·지원자 상세에서 같이 쓴다.
import { SUBMISSION_STATUSES, type SubmissionStatus } from "@/lib/constants/options";
import { cn } from "@/lib/cn";

/** 상태마다 무슨 뜻인지 버튼 아래에 짧게 보여 준다 */
const HINTS: Record<SubmissionStatus, string> = {
  received: "아직 연락 전",
  contacted: "전화·문자 했어요",
  matched: "수업이 정해졌어요",
  rejected: "진행하지 않아요",
};

const ACTIVE: Record<SubmissionStatus, string> = {
  received: "border-accent bg-accent-soft text-accent",
  contacted: "border-info bg-info-soft text-info",
  matched: "border-brand bg-brand-soft text-brand-strong",
  rejected: "border-ink-muted bg-canvas text-ink",
};

export default function StatusButtons({
  id,
  current,
  back,
  action,
}: {
  id: string;
  current: SubmissionStatus;
  /** 저장한 뒤 돌아올 주소 (지금 보고 있는 상세 화면) */
  back: string;
  action: (formData: FormData) => Promise<void>;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-lg font-bold">상태</legend>
      <p className="-mt-1 mb-1 text-sm text-ink-muted">누르면 바로 바뀌어요.</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {SUBMISSION_STATUSES.map((s) => {
          const active = s.value === current;
          return (
            <form key={s.value} action={action}>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="status" value={s.value} />
              <input type="hidden" name="back" value={back} />
              <button
                type="submit"
                disabled={active}
                aria-pressed={active}
                className={cn(
                  "flex min-h-16 w-full flex-col items-center justify-center rounded-xl border-2 px-2 py-2 text-center",
                  active ? ACTIVE[s.value] : "border-line bg-surface text-ink hover:border-ink-muted",
                )}
              >
                <span className="text-base font-bold">
                  {active && "✓ "}
                  {s.label}
                </span>
                <span className={cn("text-xs", active ? "" : "text-ink-muted")}>{HINTS[s.value]}</span>
              </button>
            </form>
          );
        })}
      </div>
    </fieldset>
  );
}
