// 기관 맞춤형 질문 8개의 답변 ↔ 주소(?fields=...&country=...) 변환
// 질문 화면(/find) → 추천 결과(/find/result) → 강사 상세 → 강의 요청 폼(/request)까지 답변을 주소로 넘긴다.
import {
  BUDGET_RANGES,
  CLASS_FORMATS,
  COUNTRIES,
  FIELDS,
  HEADCOUNT_RANGES,
  REGIONS,
  TARGETS,
  valuesOf,
  type Option,
} from "@/lib/constants/options";

export type FindAnswers = {
  fields: string[]; // 1. 분야 (복수)
  country: string | null; // 2. 국가
  targets: string[]; // 3. 대상 (복수)
  headcount: string | null; // 4. 인원 구간
  region: string | null; // 5. 지역 (시·도)
  address: string; // 5. 주소
  date: string | null; // 6. 날짜 YYYY-MM-DD
  time: string; // 6. 시간
  flexible: boolean; // 6. 아직 미정/협의 가능
  format: string | null; // 7. 수업 형태
  budget: string | null; // 8. 예산 구간
  material: boolean; // 8. 재료비 포함
};

/** 주소 이름표 (질문 화면의 input name 과 같다) */
export const ANSWER_KEYS = {
  fields: "fields",
  country: "country",
  targets: "targets",
  headcount: "headcount",
  region: "region",
  address: "address",
  date: "date",
  time: "time",
  flexible: "flexible",
  format: "format",
  budget: "budget",
  material: "material",
} as const;

type Params = Record<string, string | string[] | undefined> | URLSearchParams;

function getAll(params: Params, key: string): string[] {
  if (params instanceof URLSearchParams) return params.getAll(key);
  const v = params[key];
  return v === undefined ? [] : Array.isArray(v) ? v : [v];
}

/** 주소에서 답변 읽기. 선택지에 없는 값은 버린다. */
export function parseAnswers(params: Params): FindAnswers {
  const one = (key: string) => getAll(params, key)[0]?.trim() ?? "";
  const pick = (key: string, options: readonly Option[]) => {
    const value = one(key);
    return valuesOf(options).includes(value) ? value : null;
  };
  const many = (key: string, options: readonly Option[]) => {
    const allowed = new Set(valuesOf(options));
    return [...new Set(getAll(params, key))].filter((v) => allowed.has(v));
  };
  const date = one(ANSWER_KEYS.date);
  return {
    fields: many(ANSWER_KEYS.fields, FIELDS),
    country: pick(ANSWER_KEYS.country, COUNTRIES),
    targets: many(ANSWER_KEYS.targets, TARGETS),
    headcount: pick(ANSWER_KEYS.headcount, HEADCOUNT_RANGES),
    region: pick(ANSWER_KEYS.region, REGIONS),
    address: one(ANSWER_KEYS.address).slice(0, 200),
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
    time: one(ANSWER_KEYS.time).slice(0, 50),
    flexible: one(ANSWER_KEYS.flexible) === "1",
    format: pick(ANSWER_KEYS.format, CLASS_FORMATS),
    budget: pick(ANSWER_KEYS.budget, BUDGET_RANGES),
    material: one(ANSWER_KEYS.material) === "1",
  };
}

/** 답변 → 주소 뒤에 붙일 글자 (예: "fields=a&fields=b&country=VN") */
export function answersToQuery(a: FindAnswers): string {
  const q = new URLSearchParams();
  a.fields.forEach((f) => q.append(ANSWER_KEYS.fields, f));
  if (a.country) q.set(ANSWER_KEYS.country, a.country);
  a.targets.forEach((t) => q.append(ANSWER_KEYS.targets, t));
  if (a.headcount) q.set(ANSWER_KEYS.headcount, a.headcount);
  if (a.region) q.set(ANSWER_KEYS.region, a.region);
  if (a.address) q.set(ANSWER_KEYS.address, a.address);
  if (a.date) q.set(ANSWER_KEYS.date, a.date);
  if (a.time) q.set(ANSWER_KEYS.time, a.time);
  if (a.flexible) q.set(ANSWER_KEYS.flexible, "1");
  if (a.format) q.set(ANSWER_KEYS.format, a.format);
  if (a.budget) q.set(ANSWER_KEYS.budget, a.budget);
  if (a.material) q.set(ANSWER_KEYS.material, "1");
  return q.toString();
}

/** 8개 질문에 필요한 답이 모두 있는지 (추천 결과를 보여줄 수 있는지) */
export function isComplete(a: FindAnswers) {
  return (
    a.fields.length > 0 &&
    a.country !== null &&
    a.targets.length > 0 &&
    a.headcount !== null &&
    a.region !== null &&
    (a.date !== null || a.flexible) &&
    a.format !== null &&
    a.budget !== null
  );
}
