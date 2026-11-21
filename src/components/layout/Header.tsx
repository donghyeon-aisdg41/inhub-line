"use client";

// 상단 메뉴: 검은 바탕, 왼쪽 로고, 가운데 메뉴. 지금 보고 있는 구역의 메뉴가 그 구역 색으로 표시된다.
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/find", label: "강사 찾기", match: ["/find", "/request", "/instructors", "/activities"], on: "text-green bg-[#12301b]", hover: "hover:text-green" },
  { href: "/jobs", label: "일자리 찾기", match: ["/jobs"], on: "text-orange bg-[#382510]", hover: "hover:text-orange" },
] as const;

export default function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-surface bg-header">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
        <Link href="/" aria-label="InHub 처음 화면" className="flex min-h-11 shrink-0 items-center">
          <Image src="/logo.png" alt="InHub" width={420} height={137} priority className="h-8 w-auto sm:h-9" />
        </Link>
        <Suspense fallback={<NavLinks pathname={null} />}>
          <CurrentNavLinks />
        </Suspense>
      </div>
    </header>
  );
}

function CurrentNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

function NavLinks({ pathname }: { pathname: string | null }) {
  const isAdmin = pathname?.startsWith("/admin") ?? false;
  return (
    <nav className="flex items-center gap-1 sm:gap-4">
      {NAV.map((item) => {
        const active = pathname !== null && item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "px-2.5 py-2 text-[15px] font-medium text-ink-muted transition-colors sm:px-3",
              item.hover,
              active && cn("font-bold", item.on),
            )}
          >
            {item.label}
          </Link>
        );
      })}
      <Link
        href="/admin"
        aria-current={isAdmin ? "page" : undefined}
        className={cn(
          "hidden px-2 py-2 text-[13px] font-medium text-ink-muted transition-colors hover:text-pink sm:block",
          isAdmin && "font-bold text-pink",
        )}
      >
        관리자
      </Link>
    </nav>
  );
}
