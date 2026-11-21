"use client";

// 브라우저 쪽 문구 제공. 레이아웃이 지금 언어의 문구를 넘겨 주고, 화면 조각은 useI18n() 으로 꺼내 쓴다.
// 언어 공급자 밖(관리자 화면)에서는 한국어가 기본값이다.
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { DEFAULT_LOCALE, localizePath, type Locale } from "./config";
import ko, { type Messages } from "./messages/ko";

type I18n = { locale: Locale; m: Messages; path: (p: string) => string };

const I18nContext = createContext<I18n>({ locale: DEFAULT_LOCALE, m: ko, path: (p) => p });

export function I18nProvider({ locale, messages, children }: { locale: Locale; messages: Messages; children: ReactNode }) {
  const value = useMemo(() => ({ locale, m: messages, path: (p: string) => localizePath(locale, p) }), [locale, messages]);
  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n() {
  return useContext(I18nContext);
}
