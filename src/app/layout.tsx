import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { siteUrl } from "@/lib/site-url";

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
  themeColor: "#000000",
  colorScheme: "dark",
};

// 글꼴: 원티드 산스 (조원 디자인과 같은 글꼴). 버전을 고정해서 불러온다.
const WANTED_SANS = "https://cdn.jsdelivr.net/npm/wanted-sans@1.0.3/fonts/webfonts/variable/split/WantedSansVariable.min.css";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link rel="stylesheet" href={WANTED_SANS} precedence="default" />
      </head>
      <body className="flex min-h-full flex-col">
        <Header />
        <div className="flex flex-1 flex-col">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
