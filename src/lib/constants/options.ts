/**
 * 선택지 상수 (단 하나의 기준)
 *
 * 수요자 맞춤형 질문, 강사 프로필, 일자리 공고가 모두 이 파일의 목록을 쓴다.
 * 같은 목록을 써야 추천이 맞는다.
 *
 * - value: DB에 저장되는 값. 한 번 정하면 바꾸지 않는다 (바꾸면 기존 데이터와 안 맞음).
 * - label: 화면에 보이는 글자. 언제든 바꿔도 된다.
 * - 항목을 추가할 때는 맨 뒤에 추가하는 것을 권장한다.
 */

export type Option<V extends string = string> = {
  readonly value: V;
  readonly label: string;
};

/** value 목록만 뽑기 (예: 검사용) */
export const valuesOf = <V extends string>(options: readonly Option<V>[]) =>
  options.map((o) => o.value);

/** value → label 변환 (모르는 값이면 value 그대로) */
export const labelOf = (options: readonly Option[], value: string | null | undefined) =>
  options.find((o) => o.value === value)?.label ?? value ?? "";

// ─────────────────────────────────────────────
// 1. 분야 (수요자: 복수선택 / 강사: 수업 분야 / 공고: 분야)
// ─────────────────────────────────────────────
export const FIELDS = [
  { value: "multicultural_education", label: "다문화 이해교육" },
  { value: "culture_experience", label: "다문화 체험수업" },
  { value: "booth_experience", label: "현장부스체험" },
  { value: "large_lecture", label: "강당대규모강연" },
  { value: "book_concert", label: "북콘서트" },
  { value: "meet_the_author", label: "작가와의 만남" },
  { value: "other", label: "기타" },
] as const satisfies readonly Option[];
export type Field = (typeof FIELDS)[number]["value"];

// ─────────────────────────────────────────────
// 2. 국가 (수요자: 단일선택 / 강사: 국적 / 공고: 국가 / 지원자: 국적) — 21개국, 가나다순
// ─────────────────────────────────────────────
export const COUNTRIES = [
  { value: "TW", label: "대만" },
  { value: "RU", label: "러시아" },
  { value: "MY", label: "말레이시아" },
  { value: "MX", label: "멕시코" },
  { value: "MA", label: "모로코" },
  { value: "MN", label: "몽골" },
  { value: "MM", label: "미얀마" },
  { value: "BD", label: "방글라데시" },
  { value: "VN", label: "베트남" },
  { value: "BO", label: "볼리비아" },
  { value: "HN", label: "온두라스" },
  { value: "UZ", label: "우즈베키스탄" },
  { value: "EG", label: "이집트" },
  { value: "JP", label: "일본" },
  { value: "CN", label: "중국" },
  { value: "KH", label: "캄보디아" },
  { value: "KG", label: "키르기스스탄" },
  { value: "TH", label: "태국" },
  { value: "TR", label: "튀르키예" },
  { value: "PE", label: "페루" },
  { value: "PH", label: "필리핀" },
] as const satisfies readonly Option[];
export type Country = (typeof COUNTRIES)[number]["value"];

// ─────────────────────────────────────────────
// 3. 대상·기관 유형 (수요자: 복수선택 / 강사: 대상 / 공고: 대상)
// ─────────────────────────────────────────────
export const TARGETS = [
  { value: "kindergarten", label: "어린이집/유치원" },
  { value: "elementary", label: "초등학교" },
  { value: "middle", label: "중학교" },
  { value: "high", label: "고등학교" },
  { value: "library", label: "도서관" },
  { value: "public_agency", label: "공공기관" },
  { value: "other", label: "기타" },
] as const satisfies readonly Option[];
export type Target = (typeof TARGETS)[number]["value"];

// ─────────────────────────────────────────────
// 4. 인원 구간 (수요자: 단일선택)
// ─────────────────────────────────────────────
export const HEADCOUNT_RANGES = [
  { value: "under_20", label: "20명 이하" },
  { value: "21_50", label: "21~50명" },
  { value: "51_100", label: "51~100명" },
  { value: "over_100", label: "100명 초과" },
] as const satisfies readonly Option[];
export type HeadcountRange = (typeof HEADCOUNT_RANGES)[number]["value"];

// ─────────────────────────────────────────────
// 5. 지역 — 시·도 17개 (수요자: 단일선택 / 강사: 수업 가능 지역(복수) / 공고: 지역)
// ─────────────────────────────────────────────
export const REGIONS = [
  { value: "seoul", label: "서울" },
  { value: "busan", label: "부산" },
  { value: "daegu", label: "대구" },
  { value: "incheon", label: "인천" },
  { value: "gwangju", label: "광주" },
  { value: "daejeon", label: "대전" },
  { value: "ulsan", label: "울산" },
  { value: "sejong", label: "세종" },
  { value: "gyeonggi", label: "경기" },
  { value: "gangwon", label: "강원" },
  { value: "chungbuk", label: "충북" },
  { value: "chungnam", label: "충남" },
  { value: "jeonbuk", label: "전북" },
  { value: "jeonnam", label: "전남" },
  { value: "gyeongbuk", label: "경북" },
  { value: "gyeongnam", label: "경남" },
  { value: "jeju", label: "제주" },
] as const satisfies readonly Option[];
export type Region = (typeof REGIONS)[number]["value"];

// ─────────────────────────────────────────────
// 7. 수업 형태 (수요자: 단일선택 / 강사: 수업 방식(복수))
// ─────────────────────────────────────────────
export const CLASS_FORMATS = [
  { value: "lecture", label: "강의형" },
  { value: "hands_on", label: "체험/실습형" },
  { value: "discussion", label: "토론형" },
  { value: "other", label: "기타" },
] as const satisfies readonly Option[];
export type ClassFormat = (typeof CLASS_FORMATS)[number]["value"];

// ─────────────────────────────────────────────
// 8. 예산 구간 (수요자: 단일선택) + 재료비 포함 여부는 별도 체크박스
// TODO: 금액은 대표님 확인 전 임시값. label 만 바꾸면 화면에 반영된다.
//       구간 개수를 바꾸면 value 도 새로 정하고, 기존 요청 데이터를 확인할 것.
// ─────────────────────────────────────────────
export const BUDGET_RANGES = [
  { value: "range_1", label: "10만 원 이하" },
  { value: "range_2", label: "10만~30만 원" },
  { value: "range_3", label: "30만~50만 원" },
  { value: "range_4", label: "50만 원 초과" },
  { value: "undecided", label: "협의 가능" },
] as const satisfies readonly Option[];
export type BudgetRange = (typeof BUDGET_RANGES)[number]["value"];

// ─────────────────────────────────────────────
// 요청·지원 상태값: 접수 → 연락 완료 → 매칭 완료 / 반려
// (DB의 submission_status 타입과 같아야 한다: supabase/schema.sql)
// ─────────────────────────────────────────────
export const SUBMISSION_STATUSES = [
  { value: "received", label: "접수" },
  { value: "contacted", label: "연락 완료" },
  { value: "matched", label: "매칭 완료" },
  { value: "rejected", label: "반려" },
] as const satisfies readonly Option[];
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number]["value"];

// ─────────────────────────────────────────────
// 추천 설정
// ─────────────────────────────────────────────
export const RECOMMEND_SETTINGS = {
  /** true: 국가(=강사 국적)가 같은 강사만 추천 / false: 다르면 점수만 낮춤. 아직 미정 */
  requireCountryMatch: true,
  /** 항목별 가중치: 겹치는 항목이 많을수록 위로 */
  weights: {
    country: 3,
    field: 2,
    target: 2,
    classFormat: 1,
    region: 1,
  },
  /** 조건에 맞는 강사가 0명일 때 조건을 완화해서 보여줄 최대 인원 */
  fallbackLimit: 6,
} as const;

// ─────────────────────────────────────────────
// 스팸 방지 (로그인 없는 폼) — DB 트리거의 값과 맞춰서 바꿀 것
// ─────────────────────────────────────────────
export const SPAM_SETTINGS = {
  /** 같은 연락처로 다시 제출할 수 있기까지 기다리는 시간(분) */
  cooldownMinutes: 10,
} as const;
