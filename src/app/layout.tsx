import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { siteUrl } from "@/lib/site-url";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

const DESCRIPTION = "아시안허브 소속 이주민 강사와 수업이 필요한 학교·도서관·기관을 이어 드려요.";

export const metadata: Metadata = {
  // 공유 미리보기 이미지 등의 주소를 완전한 주소(https://...)로 만들기 위한 기준 주소
  metadataBase: new URL(siteUrl()),
  title: {
    default: "InHub | 아시안허브 이주민 강사 연결",
    template: "%s | InHub",
  },
  description: DESCRIPTION,
  openGraph: {
    title: "InHub | 아시안허브 이주민 강사 연결",
    description: DESCRIPTION,
    siteName: "InHub",
    locale: "ko_KR",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f766e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Header />
        <div className="flex flex-1 flex-col">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
