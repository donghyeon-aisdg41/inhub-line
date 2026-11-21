// 스팸 방지 숨김 칸 이름 (SpamGuard 컴포넌트와 서버 검사 lib/spam.ts 가 함께 쓴다)
export const HONEYPOT_FIELD = "website";
export const STARTED_AT_FIELD = "form_started_at";

/** 서버에서 폼을 그릴 때의 시각. SpamGuard 의 startedAt 으로 넘긴다. (요청마다 새로 그리는 화면에서만 쓴다) */
export function formStartedAt() {
  return Date.now();
}
