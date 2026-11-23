// 방문자 화면의 바탕 (언어별). 주소의 [lang] = 언어 코드. 한국어는 proxy 가 /ko 를 숨겨서 /jobs 처럼 보인다.
// 관리자 화면은 src/app/admin/layout.tsx 가 따로 바탕이 된다.
import type { Metadata, Viewport } from "next";
import "../globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Tutorial from "@/components/layout/Tutorial";
import { I18nProvider } from "@/i18n/client";
import { INTL_LOCALE, LOCALES, RTL_LOCALES, localizePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { siteUrl } from "@/lib/site-url";
import { FONT_LINKS } from "@/components/layout/fonts";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { locale, m } = await getI18n();
  return {
    // 공유 미리보기 이미지 등의 주소를 완전한 주소(https://...)로 만들기 위한 기준 주소
    metadataBase: new URL(siteUrl()),
    title: { default: m.meta.title, template: "%s | InHub" },
    description: m.meta.description,
    // 검색엔진에 '같은 페이지의 다른 언어판'을 알려 준다
    alternates: {
      languages: Object.fromEntries(LOCALES.map((l) => [INTL_LOCALE[l], localizePath(l, "/")])),
    },
    openGraph: {
      title: m.meta.title,
      description: m.meta.description,
      siteName: "InHub",
      locale: INTL_LOCALE[locale].replace("-", "_"),
      type: "website",
      // 공유 미리보기 이미지 (src/app/opengraph-image.tsx, 모든 언어 공통)
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "InHub" }],
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const { locale, m } = await getI18n();
  return (
    <html lang={INTL_LOCALE[locale]} dir={RTL_LOCALES.includes(locale) ? "rtl" : "ltr"} className="h-full antialiased">
      <head>
        <FONT_LINKS />
      </head>
      <body className="flex min-h-full flex-col">
        <I18nProvider locale={locale} messages={m}>
          <Tutorial />
          <Header />
          <div className="flex flex-1 flex-col">{children}</div>
          <Footer />
        </I18nProvider>
      </body>
    </html>
  );
}
