"use client";

// 목록에서 상태를 바로 바꾸는 선택칸. 고르면 바로 저장되고, 목록 위에 '되돌리기'가 나온다.
import { useRef } from "react";
import { SUBMISSION_STATUSES, type SubmissionStatus } from "@/lib/constants/options";

export function QuickStatus({
  action,
  id,
  status,
  back,
  label,
}: {
  action: (formData: FormData) => void | Promise<void>;
  id: string;
  status: SubmissionStatus;
  /** 저장한 뒤 돌아올 목록 주소 (걸러 보기 유지) */
  back: string;
  /** 화면 읽기 프로그램용 이름 (예: '○○초등학교 상태') */
  label: string;
}) {
  const form = useRef<HTMLFormElement>(null);
  return (
    <form ref={form} action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="back" value={back} />
      <select
        name="status"
        defaultValue={status}
        aria-label={label}
        onChange={() => form.current?.requestSubmit()}
        className="min-h-9 rounded-lg border border-line bg-surface px-2 text-sm font-bold"
      >
        {SUBMISSION_STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      <noscript>
        <button type="submit" className="ml-1 text-sm underline">
          바꾸기
        </button>
      </noscript>
    </form>
  );
}
