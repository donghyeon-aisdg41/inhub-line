// 다국어 설정 (서버·브라우저·proxy 어디서나 쓸 수 있다)
// 언어를 추가하려면: LOCALES 에 코드 추가 → 아래 표들에 한 줄씩 → messages/<코드>.ts 만들기 → messages/index.ts 에 등록.
// 주소: 한국어는 앞에 아무것도 붙이지 않고(/jobs), 다른 언어는 언어 코드를 붙인다(/en/jobs, /vi/jobs).

export const LOCALES = [
  "ko",
  "en",
  "vi",
  "zh",
  "zh-tw",
  "ru",
  "es",
  "ar",
  "mn",
  "my",
  "km",
  "bn",
  "uz",
  "ja",
  "th",
  "tr",
  "ms",
  "fil",
  "ky",
] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "ko";

/** 고른 언어를 기억하는 쿠키 이름 */
export const LOCALE_COOKIE = "lang";

/** 언어 고르기 메뉴에 보이는 이름 (그 언어로 쓴 이름) */
export const LOCALE_NAMES: Record<Locale, string> = {
  ko: "한국어",
  en: "English",
  vi: "Tiếng Việt",
  zh: "简体中文",
  "zh-tw": "繁體中文",
  ru: "Русский",
  es: "Español",
  ar: "العربية",
  mn: "Монгол",
  my: "မြန်မာ",
  km: "ខ្មែរ",
  bn: "বাংলা",
  uz: "Oʻzbekcha",
  ja: "日本語",
  th: "ไทย",
  tr: "Türkçe",
  ms: "Bahasa Melayu",
  fil: "Filipino",
  ky: "Кыргызча",
};

/** 날짜 표시·html lang 에 쓰는 정식 코드 */
export const INTL_LOCALE: Record<Locale, string> = {
  ko: "ko-KR",
  en: "en-US",
  vi: "vi-VN",
  zh: "zh-CN",
  "zh-tw": "zh-TW",
  ru: "ru-RU",
  es: "es-ES",
  ar: "ar-EG",
  mn: "mn-MN",
  my: "my-MM",
  km: "km-KH",
  bn: "bn-BD",
  uz: "uz-UZ",
  ja: "ja-JP",
  th: "th-TH",
  tr: "tr-TR",
  ms: "ms-MY",
  fil: "fil-PH",
  ky: "ky-KG",
};

/** 오른쪽에서 왼쪽으로 쓰는 언어 */
export const RTL_LOCALES: readonly Locale[] = ["ar"];

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** '/jobs' → 한국어 '/jobs', 영어 '/en/jobs'. 관리자 화면 주소와 바깥 주소는 그대로 둔다. */
export function localizePath(locale: Locale, path: string) {
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/admin")) return path;
  if (locale === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** '/en/jobs' → { locale: 'en', path: '/jobs' }. 언어 코드가 없으면 한국어. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const first = pathname.split("/")[1];
  if (isLocale(first) && first !== DEFAULT_LOCALE) {
    return { locale: first, path: pathname.slice(first.length + 1) || "/" };
  }
  return { locale: DEFAULT_LOCALE, path: pathname };
}

/** '{n}개' 같은 글자의 {이름} 자리를 채운다 */
export function fmt(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

/** 선택지 이름 (지금 언어). 예) optionName(m.options.countries, "VN") → "베트남" / "Vietnam" */
export function optionName(labels: Record<string, string>, value: string | null | undefined) {
  return value ? (labels[value] ?? value) : "";
}

export function optionNames(labels: Record<string, string>, values: readonly string[], separator = ", ") {
  return values.map((v) => optionName(labels, v)).join(separator);
}
