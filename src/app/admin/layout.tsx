// 관리자 화면의 바탕 (한국어만). 방문자 화면은 src/app/[lang]/layout.tsx.
import type { Metadata, Viewport } from "next";
import "../globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { FONT_LINKS } from "@/components/layout/fonts";
import { siteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "관리자 | InHub", template: "%s | InHub 관리자" },
  robots: { index: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        <FONT_LINKS />
      </head>
      <body className="flex min-h-full flex-col">
        <Header />
        {/* 관리자 화면 강조색 = 로고 분홍 (globals.css 의 [data-section="admin"]) */}
        <div data-section="admin" className="flex flex-1 flex-col">
          {children}
        </div>
        <Footer tutorial={false} />
      </body>
    </html>
  );
}
