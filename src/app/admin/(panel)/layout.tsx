// 관리자 화면 틀: 넓은 화면은 왼쪽 메뉴 + 오른쪽 내용 (조원 디자인), 휴대폰은 위쪽 가로 메뉴
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/admin/actions";
import AdminNav from "./AdminNav";

export const metadata: Metadata = {
  title: { default: "관리자", template: "%s | InHub 관리자" },
  robots: { index: false },
};

const smallLink = "rounded-lg px-3 py-1.5 text-sm font-medium text-ink-muted hover:bg-raised hover:text-ink";

export default function AdminPanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col">
      {/* 휴대폰·태블릿: 위쪽 메뉴 */}
      <div className="border-b border-line bg-surface sm:hidden">
        <div className="flex items-center justify-between gap-2 px-4 pt-3">
          <p className="text-sm font-bold text-ink-muted">관리자 페이지</p>
          <div className="flex items-center gap-1">
            <Link href="/" className={smallLink}>
              사이트 보기
            </Link>
            <Link href="/admin/account" className={smallLink}>
              내 계정
            </Link>
            <form action={logout}>
              <button type="submit" className={smallLink}>
                로그아웃
              </button>
            </form>
          </div>
        </div>
        <AdminNav layout="top" />
      </div>

      <div className="mx-auto flex w-full max-w-[1200px] flex-1 items-start gap-6 sm:px-4 sm:py-6">
        {/* 넓은 화면: 왼쪽 메뉴 */}
        <aside className="sticky top-[72px] hidden w-48 shrink-0 flex-col gap-2 rounded-xl border border-line bg-surface p-2.5 sm:flex lg:w-52">
          <p className="px-3 pt-2 pb-3 font-bold">아시안허브 관리자</p>
          <AdminNav layout="side" />
          <div className="mt-2 flex flex-col gap-0.5 border-t border-line pt-2">
            <Link href="/admin/account" className={smallLink}>
              내 계정
            </Link>
            <form action={logout}>
              <button type="submit" className={`${smallLink} w-full text-left`}>
                로그아웃
              </button>
            </form>
            <Link href="/" className={smallLink}>
              사이트 보기
            </Link>
          </div>
        </aside>

        {/* 오른쪽 내용. 관리자 화면은 로그인 정보(쿠키)를 읽으므로 Suspense 안에서 그린다 (Next.js 16 Cache Components) */}
        <div className="flex min-w-0 flex-1 flex-col">
          <Suspense fallback={<p className="px-4 py-8 text-ink-muted">불러오는 중…</p>}>{children}</Suspense>
        </div>
      </div>
    </div>
  );
}
