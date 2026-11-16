"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/cn";

const TABS = [
  { href: "/admin", label: "대시보드" },
  { href: "/admin/requests", label: "강의 요청" },
  { href: "/admin/applications", label: "지원자" },
  { href: "/admin/instructors", label: "강사 프로필" },
  { href: "/admin/jobs", label: "공고" },
] as const;

/** 관리자 메뉴. 현재 주소(usePathname)는 요청 시점에만 알 수 있어서, 그 전에는 선택 표시 없이 그린다. */
export default function AdminNav() {
  return (
    <Suspense fallback={<NavTabs pathname={null} />}>
      <CurrentNavTabs />
    </Suspense>
  );
}

function CurrentNavTabs() {
  return <NavTabs pathname={usePathname()} />;
}

function NavTabs({ pathname }: { pathname: string | null }) {
  return (
    <nav className="mx-auto max-w-screen-lg overflow-x-auto px-2" aria-label="관리자 메뉴">
      <ul className="flex min-w-max">
        {TABS.map((tab) => {
          const active =
            pathname !== null &&
            (tab.href === "/admin" ? pathname === "/admin" : pathname.startsWith(tab.href));
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block border-b-3 px-3 py-3 text-base font-medium whitespace-nowrap",
                  active ? "border-brand font-bold text-brand" : "border-transparent text-ink-muted hover:text-ink",
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
