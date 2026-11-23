// 관리자가 한국어로 쓴 글의 번역본 고르기 (DB 의 translations 칸).
// 번역이 없거나 그 칸만 비어 있으면 한국어 원문을 그대로 보여 준다.
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";

/** 번역할 칸. 이름·숫자·날짜·선택지 값은 번역하지 않는다. */
export const TRANSLATED_FIELDS = {
  instructor_profiles: ["intro", "career", "certificates", "keywords"],
  job_posts: ["title", "place", "pay", "description"],
  instructor_activities: ["title", "place", "review", "review_by"],
} as const;

export type TranslatedTable = keyof typeof TRANSLATED_FIELDS;

/** 한 언어의 번역: 글은 문자열, 키워드 같은 목록은 문자열 배열 */
export type FieldTexts = Record<string, string | string[] | null>;

/** DB translations 칸 모양. _src 는 번역할 때 쓴 원문 (원문이 그대로면 다시 번역하지 않으려고 기억) */
export type Translations = { _src?: FieldTexts } & Partial<Record<Locale, FieldTexts>>;

/** row 의 번역할 칸을 지금 언어 번역으로 바꾼 사본. 한국어거나 번역이 없으면 그대로. */
// 돌려줄 때 translations 는 비운다 (18개 언어 번역을 화면으로 통째로 보내지 않게).
export function localize<T extends { translations?: Translations | null }>(row: T, locale: Locale): T {
  const t = locale === DEFAULT_LOCALE ? undefined : row.translations?.[locale];
  const out: Record<string, unknown> = { ...row, translations: {} };
  if (!t) return out as T;
  for (const [key, value] of Object.entries(t)) {
    if (!(key in out) || value === null || value === undefined) continue;
    // 원문이 비어 있으면 번역도 쓰지 않는다 (원문을 지웠는데 예전 번역이 남은 경우)
    const original = out[key];
    if (original === null || original === "" || (Array.isArray(original) && original.length === 0)) continue;
    // 키워드 개수가 원문과 다르면 (원문을 고쳤는데 번역이 아직이면) 원문 그대로
    if (Array.isArray(original) && (!Array.isArray(value) || value.length !== original.length)) continue;
    out[key] = value;
  }
  return out as T;
}

/** DB에 그 칸이 없다는 오류 (translations 칸을 만드는 SQL 실행 전) */
export const isMissingColumn = (error: { code?: string }) => error.code === "42703" || error.code === "PGRST204";

/** 읽을 칸 목록에서 translations 빼기 */
export const withoutTranslations = (columns: string) => columns.replace(/,\s*translations\b/, "");

export const localizeAll = <T extends { translations?: Translations | null }>(rows: T[], locale: Locale) =>
  rows.map((r) => localize(r, locale));
