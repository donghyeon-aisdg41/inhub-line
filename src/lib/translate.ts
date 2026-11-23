// 관리자가 저장한 한국어 글을 Google 번역(Cloud Translation API)으로 18개 언어로 바꿔 DB 에 넣는다.
// 열쇠는 Vercel·.env.local 의 GOOGLE_TRANSLATE_API_KEY (비밀 값이라 코드·채팅·GitHub 에 쓰지 말 것).
// 열쇠가 없거나 번역이 실패해도 저장은 그대로 되고, 사이트는 한국어 원문을 보여 준다.
import "server-only";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/i18n/config";
import { TRANSLATED_FIELDS, type FieldTexts, type TranslatedTable, type Translations } from "@/lib/localize";
import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** 우리 언어 코드 → Google 번역 언어 코드 (다른 것만) */
const GOOGLE_CODE: Partial<Record<Locale, string>> = { zh: "zh-CN", "zh-tw": "zh-TW", fil: "tl" };
const TARGETS = LOCALES.filter((l) => l !== DEFAULT_LOCALE);

export const translationEnabled = () => Boolean(process.env.GOOGLE_TRANSLATE_API_KEY);

/** row 에서 번역할 칸만 뽑는다 (빈 칸은 null) */
function sourceOf(table: TranslatedTable, row: Record<string, unknown>): FieldTexts {
  const src: FieldTexts = {};
  for (const key of TRANSLATED_FIELDS[table]) {
    const v = row[key];
    if (Array.isArray(v)) src[key] = v.filter((x): x is string => typeof x === "string" && x.trim() !== "");
    else src[key] = typeof v === "string" && v.trim() !== "" ? v : null;
  }
  return src;
}

const sameSource = (a: FieldTexts | undefined, b: FieldTexts) => JSON.stringify(a ?? null) === JSON.stringify(b);

/** 한 언어로 여러 문장을 한 번에 번역 */
async function googleTranslate(texts: string[], target: Locale, key: string): Promise<string[]> {
  const res = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q: texts, source: "ko", target: GOOGLE_CODE[target] ?? target, format: "text" }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Google 번역 오류 ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const json = (await res.json()) as { data?: { translations?: { translatedText: string }[] } };
  const out = json.data?.translations?.map((t) => t.translatedText) ?? [];
  if (out.length !== texts.length) throw new Error("Google 번역 결과 개수가 맞지 않아요");
  return out;
}

/** 원문을 18개 언어로 번역한 translations 값 */
async function buildTranslations(src: FieldTexts, key: string): Promise<Translations> {
  // 번역할 문장을 한 줄로 펼친다 (키워드 목록은 하나씩)
  const slots: { field: string; index: number | null }[] = [];
  const texts: string[] = [];
  for (const [field, value] of Object.entries(src)) {
    if (Array.isArray(value)) {
      value.forEach((v, i) => {
        slots.push({ field, index: i });
        texts.push(v);
      });
    } else if (value) {
      slots.push({ field, index: null });
      texts.push(value);
    }
  }
  const result: Translations = { _src: src };
  if (texts.length === 0) return result;

  const perLocale = await Promise.all(TARGETS.map((l) => googleTranslate(texts, l, key)));
  TARGETS.forEach((locale, li) => {
    const t: FieldTexts = {};
    slots.forEach((slot, si) => {
      const text = perLocale[li][si];
      if (slot.index === null) t[slot.field] = text;
      else {
        const list = (t[slot.field] as string[] | undefined) ?? [];
        list[slot.index] = text;
        t[slot.field] = list;
      }
    });
    result[locale] = t;
  });
  return result;
}

/**
 * 저장한 row 의 번역을 만들어 DB 에 넣는다. 원문이 예전 번역 때와 같으면 다시 번역하지 않는다.
 * 실패해도 저장을 막지 않는다. 돌려주는 값: 'skipped'(열쇠 없음) | 'same'(원문 그대로) | 'done' | 'failed'
 */
export async function translateRow(
  supabase: Supabase,
  table: TranslatedTable,
  id: string,
  row: Record<string, unknown>,
): Promise<"skipped" | "same" | "done" | "failed"> {
  const key = process.env.GOOGLE_TRANSLATE_API_KEY;
  const src = sourceOf(table, row);

  const { data: before, error: readError } = await supabase.from(table).select("translations").eq("id", id).maybeSingle();
  if (readError) {
    console.error(`[translate] ${table} ${id} 읽기 실패:`, readError.message);
    return "failed";
  }
  const old = (before?.translations ?? {}) as Translations;
  if (sameSource(old._src, src) && Object.keys(old).length > 1) return "same";

  if (!key) {
    // 열쇠가 없으면 예전 번역(원문이 바뀌어 틀린 내용)을 지워서 한국어 원문이 보이게
    if (Object.keys(old).length > 0) await supabase.from(table).update({ translations: {} }).eq("id", id);
    return "skipped";
  }

  let translations: Translations = {};
  let status: "done" | "failed" = "done";
  try {
    translations = await buildTranslations(src, key);
  } catch (e) {
    console.error(`[translate] ${table} ${id} 번역 실패:`, e instanceof Error ? e.message : e);
    status = "failed";
  }
  const { error } = await supabase.from(table).update({ translations }).eq("id", id);
  if (error) {
    console.error(`[translate] ${table} ${id} 저장 실패:`, error.message);
    return "failed";
  }
  return status;
}

/** 아직 번역이 없거나 원문이 바뀐 글을 모두 번역 (관리자 대시보드의 '번역 채우기' 버튼) */
export async function translateMissing(supabase: Supabase) {
  const counts = { done: 0, same: 0, failed: 0, skipped: 0 };
  for (const table of Object.keys(TRANSLATED_FIELDS) as TranslatedTable[]) {
    const columns = ["id", "translations", ...TRANSLATED_FIELDS[table]].join(", ");
    const { data, error } = await supabase.from(table).select(columns);
    if (error) throw new Error(`${table} 을(를) 읽지 못했어요: ${error.message}`);
    for (const row of (data ?? []) as unknown as Record<string, unknown>[]) {
      counts[await translateRow(supabase, table, row.id as string, row)] += 1;
    }
  }
  return counts;
}
