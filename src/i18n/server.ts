// 서버에서 지금 언어와 문구 읽기. 주소의 [lang] 값을 next/root-params 로 읽는다.
// (서버 컴포넌트 전용. 서버 액션에서는 폼의 숨김 칸 lang 을 readLocale() 로 읽는다.)
import { lang } from "next/root-params";
import { DEFAULT_LOCALE, isLocale, localizePath, type Locale } from "./config";
import { loadMessages } from "./messages";

export async function getLocale(): Promise<Locale> {
  const value = await lang();
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export async function getI18n() {
  const locale = await getLocale();
  const m = await loadMessages(locale);
  return { locale, m, path: (p: string) => localizePath(locale, p) };
}
