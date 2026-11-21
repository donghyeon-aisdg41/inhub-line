// 서버 액션(폼 제출)에서 언어 읽기: 폼에 넣은 숨김 칸 'lang' 을 쓴다.
import { DEFAULT_LOCALE, isLocale, localizePath, type Locale } from "./config";
import { loadMessages } from "./messages";

export const LOCALE_FIELD = "lang";

export async function readI18n(formData: FormData) {
  const value = formData.get(LOCALE_FIELD);
  const locale: Locale = isLocale(value) ? value : DEFAULT_LOCALE;
  const m = await loadMessages(locale);
  return { locale, m, path: (p: string) => localizePath(locale, p) };
}
