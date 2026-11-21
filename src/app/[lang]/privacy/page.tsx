// TODO: 개인정보 처리방침 (내용은 조원이 작성 중). 법적 문서라 한국어 원문이 기준이고, 다른 언어에서는 그 안내를 보여준다.
import type { Metadata } from "next";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.privacy.metaTitle };
}

export default async function Page() {
  const { locale, m } = await getI18n();
  return (
    <main className="mx-auto w-full max-w-screen-sm flex-1 p-4">
      <h1 className="text-xl font-bold">{m.privacy.title}</h1>
      {locale !== DEFAULT_LOCALE && <p className="mt-3 text-sm text-ink-muted">ⓘ {m.privacy.koreanOnly}</p>}
    </main>
  );
}
