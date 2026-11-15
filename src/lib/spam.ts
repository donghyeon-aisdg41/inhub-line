// 로그인 없는 폼(강의 요청, 일자리 지원)의 스팸 방지 - 서버에서 확인
// 1) 숨김 칸(honeypot): 사람에게는 안 보이는 칸. 자동 입력 프로그램만 채운다.
// 2) 작성 시간: 폼을 연 지 너무 빨리(MIN_FILL_MS) 제출하면 자동 입력으로 본다.
// 3) 같은 연락처 연속 제출: DB 트리거가 막는다 (supabase/schema.sql, SPAM_SETTINGS.cooldownMinutes).
import "server-only";
import { HONEYPOT_FIELD, STARTED_AT_FIELD } from "@/lib/spam-fields";

const MIN_FILL_MS = 3000;

/** 스팸으로 보이면 true */
export function looksLikeSpam(formData: FormData): boolean {
  const honeypot = String(formData.get(HONEYPOT_FIELD) ?? "");
  if (honeypot.trim() !== "") return true;

  const startedAt = Number(formData.get(STARTED_AT_FIELD));
  if (!Number.isFinite(startedAt) || startedAt <= 0) return true;
  if (Date.now() - startedAt < MIN_FILL_MS) return true;

  return false;
}

/** DB가 연속 제출을 막았을 때 나는 오류인지 */
export function isCooldownError(error: { message?: string } | null) {
  return Boolean(error?.message?.includes("TOO_MANY_SUBMISSIONS"));
}

/** 같은 공고 중복 지원 오류인지 (unique 제약 위반) */
export function isDuplicateError(error: { code?: string } | null) {
  return error?.code === "23505";
}
