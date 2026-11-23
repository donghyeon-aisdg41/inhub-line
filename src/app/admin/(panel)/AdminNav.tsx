"use client";

// 관리자 메뉴. 넓은 화면은 왼쪽 세로 메뉴(조원 디자인), 휴대폰은 위쪽 가로 메뉴(옆으로 밀어서 보기).
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/cn";

const TABS = [
  { href: "/admin", label: "대시보드" },
  { href: "/admin/requests", label: "기관 요청" },
  { href: "/admin/instructors", label: "강사 프로필" },
  { href: "/admin/jobs", label: "공고·지원자" },
] as const;

type Layout = "side" | "top";

/** 현재 주소(usePathname)는 요청 시점에만 알 수 있어서, 그 전에는 선택 표시 없이 그린다. */
export default function AdminNav({ layout }: { layout: Layout }) {
  return (
    <Suspense fallback={<NavItems pathname={null} layout={layout} />}>
      <CurrentNavItems layout={layout} />
    </Suspense>
  );
}

function CurrentNavItems({ layout }: { layout: Layout }) {
  return <NavItems pathname={usePathname()} layout={layout} />;
}

// 지원자 화면(/admin/applications)은 '공고·지원자' 메뉴 안에 있는 것으로 본다
const isActive = (href: string, pathname: string | null) => {
  if (pathname === null) return false;
  if (href === "/admin") return pathname === "/admin";
  if (href === "/admin/jobs" && pathname.startsWith("/admin/applications")) return true;
  return pathname.startsWith(href);
};

function NavItems({ pathname, layout }: { pathname: string | null; layout: Layout }) {
  if (layout === "side") {
    return (
      <nav aria-label="관리자 메뉴">
        <ul className="flex flex-col gap-0.5">
          {TABS.map((tab) => {
            const active = isActive(tab.href, pathname);
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center rounded-lg px-3 text-sm transition-colors",
                    active ? "bg-brand-soft font-bold text-brand" : "text-ink hover:bg-raised",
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

  return (
    <nav className="overflow-x-auto px-2" aria-label="관리자 메뉴">
      <ul className="flex min-w-max">
        {TABS.map((tab) => {
          const active = isActive(tab.href, pathname);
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
