// 관리자 목록 공통: 검색어 다듬기, 페이지 나누기
export const PAGE_SIZE = 20;

/** 주소의 ?page= 값 → 1 이상의 쪽 번호 */
export function parsePage(value: unknown) {
  const n = Number(typeof value === "string" ? value : 1);
  return Number.isInteger(n) && n > 0 ? n : 1;
}

/** 이 쪽에서 가져올 줄 범위 (Supabase range 는 0부터, 끝 포함) */
export function pageRange(page: number): [number, number] {
  const from = (page - 1) * PAGE_SIZE;
  return [from, from + PAGE_SIZE - 1];
}

/**
 * 주소의 ?q= 검색어. 검색 조건 문법을 깨는 글자(쉼표·괄호·별표 등)는 뺀다.
 * 비어 있으면 null.
 */
export function parseSearch(value: unknown) {
  if (typeof value !== "string") return null;
  const q = value.replace(/[,()*%\\"':]/g, " ").replace(/\s+/g, " ").trim().slice(0, 50);
  return q || null;
}

/** 검색어로 여러 칸 중 하나라도 맞으면 찾기 (Supabase .or() 조건). 숫자만 3자리 이상이면 전화번호도 찾는다. */
export function searchFilter(q: string, textColumns: string[], phoneColumn?: string) {
  const parts = textColumns.map((c) => `${c}.ilike.*${q}*`);
  const digits = q.replace(/\D/g, "");
  if (phoneColumn && digits.length >= 3) parts.push(`${phoneColumn}.like.*${digits}*`);
  return parts.join(",");
}

export type Paged<T> = { rows: T[]; total: number; page: number; pageCount: number };

export function paged<T>(rows: T[], total: number | null, page: number): Paged<T> {
  const count = total ?? rows.length;
  return { rows, total: count, page, pageCount: Math.max(1, Math.ceil(count / PAGE_SIZE)) };
}
