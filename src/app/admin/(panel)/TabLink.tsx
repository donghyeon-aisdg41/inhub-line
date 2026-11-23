// 관리자 상세 화면 위쪽 탭 (공고: 지원자/공고 내용 수정, 강사: 기본 정보/수업 현장)
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export default function TabLink({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "-mb-px border-b-3 px-4 py-3 text-base font-bold",
        active ? "border-brand text-brand" : "border-transparent text-ink-muted hover:text-ink",
      )}
    >
      {children}
    </Link>
  );
}
