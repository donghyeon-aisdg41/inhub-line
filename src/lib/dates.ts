// 날짜 도우미. 서버(Vercel)는 UTC 시간대라서 항상 한국 시간 기준으로 계산한다.
const TIME_ZONE = "Asia/Seoul";

/** 오늘 날짜 (한국 기준) 'YYYY-MM-DD' */
export function todayInSeoul() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());
}

/** 'YYYY-MM-DD' → '11월 20일 (목)'. 다른 언어면 intlLocale 을 넘긴다 (예: 'en-US' → 'Thu, November 20') */
export function formatDate(date: string | null | undefined, intlLocale = "ko-KR") {
  if (!date) return "";
  // 날짜만 있는 값은 한국 자정으로 해석
  return new Intl.DateTimeFormat(intlLocale, {
    timeZone: TIME_ZONE,
    month: "long",
    day: "numeric",
    weekday: "short",
  }).format(new Date(`${date}T00:00:00+09:00`));
}

/** 'YYYY-MM-DD' → '2026년 10월' (활동 사진 등) */
export function formatYearMonth(date: string | null | undefined, intlLocale = "ko-KR") {
  if (!date) return "";
  return new Intl.DateTimeFormat(intlLocale, { timeZone: TIME_ZONE, year: "numeric", month: "long" }).format(
    new Date(`${date}T00:00:00+09:00`),
  );
}

/** 시간까지 있는 값(timestamptz) → '2026. 11. 16. 오후 3:20' */
export function formatDateTime(value: string | null | undefined) {
  if (!value) return "";
  return new Date(value).toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "short", timeZone: TIME_ZONE });
}

/** 마감일까지 남은 날 수 (오늘 마감 = 0, 지났으면 음수) */
export function daysUntil(date: string, today = todayInSeoul()) {
  const ms = new Date(`${date}T00:00:00Z`).getTime() - new Date(`${today}T00:00:00Z`).getTime();
  return Math.round(ms / 86_400_000);
}
