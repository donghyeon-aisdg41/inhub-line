import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/admin/actions";
import AdminNav from "./AdminNav";

export const metadata: Metadata = {
  title: { default: "관리자", template: "%s | InHub 관리자" },
  robots: { index: false },
};

export default function AdminPanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-screen-lg items-center justify-between gap-2 px-4 pt-3">
          <p className="text-sm font-bold text-ink-muted">관리자 페이지</p>
          <div className="flex items-center gap-1">
            <Link href="/admin/account" className="rounded-lg px-3 py-1.5 text-sm font-medium text-ink-muted hover:bg-canvas">
              내 계정
            </Link>
            <form action={logout}>
              <button type="submit" className="rounded-lg px-3 py-1.5 text-sm font-medium text-ink-muted hover:bg-canvas">
                로그아웃
              </button>
            </form>
          </div>
        </div>
        <AdminNav />
      </div>

      {/* 관리자 화면은 로그인 정보(쿠키)를 읽으므로 Suspense 안에서 그린다 (Next.js 16 Cache Components) */}
      <Suspense fallback={<p className="mx-auto w-full max-w-screen-lg px-4 py-8 text-ink-muted">불러오는 중…</p>}>
        {children}
      </Suspense>
    </div>
  );
}
