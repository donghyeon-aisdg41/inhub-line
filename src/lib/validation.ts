// 주소·폼에서 받은 값 검사 (여러 화면이 같이 쓰는 작은 도구)
import { SUBMISSION_STATUSES, valuesOf, type SubmissionStatus } from "@/lib/constants/options";

/** DB id 모양(uuid)인지 */
export function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

/** 요청·지원 상태값(접수·연락 완료·매칭 완료·반려)이면 그대로, 아니면 null */
export function parseStatus(value: unknown): SubmissionStatus | null {
  return valuesOf(SUBMISSION_STATUSES).includes(value as SubmissionStatus) ? (value as SubmissionStatus) : null;
}
