"use client";

// 한국어가 아닌 언어로 볼 때: 강사·공고 글(관리자가 한국어로 쓴 내용)은 자동 번역이라 어색할 수 있다는 안내
import { useI18n } from "@/i18n/client";
import { DEFAULT_LOCALE } from "@/i18n/config";

export function KoreanContentNote() {
  const { locale, m } = useI18n();
  if (locale === DEFAULT_LOCALE) return null;
  return (
    <p className="rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink-muted" lang={locale}>
      ⓘ {m.common.koreanContent}
    </p>
  );
}
