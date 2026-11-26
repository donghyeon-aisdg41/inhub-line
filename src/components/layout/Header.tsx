"use client";

// 상단 메뉴: 흰 바탕, 왼쪽 로고, 오른쪽 메뉴 + 언어 고르기. 지금 보고 있는 구역의 메뉴가 그 구역 색으로 표시된다.
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { useI18n } from "@/i18n/client";
import { LOCALE_NAMES, LOCALES, isLocale, splitLocale, type Locale } from "@/i18n/config";
import Link from "@/i18n/Link";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/instructors", key: "findInstructor", match: ["/find", "/request", "/instructors", "/activities"], on: "text-green bg-raised", hover: "hover:text-green" },
  { href: "/jobs", key: "findJobs", match: ["/jobs"], on: "text-orange bg-raised", hover: "hover:text-orange" },
] as const;

export default function Header() {
  const { m } = useI18n();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-header">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-8">
        <Link href="/" aria-label={m.nav.home} className="flex min-h-11 shrink-0 items-center">
          <span role="img" aria-label="InHub" className="logo-mark h-7 sm:h-9" />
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
  const { m } = useI18n();
  const isAdmin = pathname?.startsWith("/admin") ?? false;
  // '/en/jobs' → '/jobs' 로 바꿔서 어느 구역인지 본다
  const path = pathname === null ? null : splitLocale(pathname).path;
  // 메인: '/' 또는 '/ko' 처럼 언어만 있는 주소
  const isHome = path === "/" || (path !== null && isLocale(path.slice(1)));
  return (
    <nav className="flex min-w-0 items-center gap-0.5 sm:gap-3">
      {/* 메인에는 '일자리 찾기' 큰 버튼이 있어서 위쪽 메뉴에서는 뺀다 (다른 화면에서는 보인다) */}
      {NAV.filter((item) => !(isHome && item.href === "/jobs")).map((item) => {
        const active = path !== null && item.match.some((p) => path === p || path.startsWith(`${p}/`));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "px-2 py-2 text-sm font-medium whitespace-nowrap text-ink-muted transition-colors sm:px-3 sm:text-[15px]",
              item.hover,
              // 주소를 아직 모르는 첫 화면에서는 CSS 로 숨긴다 (globals.css 의 .nav-jobs). 처음부터 안 보이게.
              path === null && item.href === "/jobs" && "nav-jobs",
              active && cn("font-bold", item.on),
            )}
          >
            {m.nav[item.key]}
          </Link>
        );
      })}
      {!isAdmin && <LanguagePicker path={path} />}
      <Link
        href="/admin"
        aria-current={isAdmin ? "page" : undefined}
        className={cn(
          "hidden px-2 py-2 text-[13px] font-medium text-ink-muted transition-colors hover:text-green sm:block",
          isAdmin && "font-bold text-green",
        )}
      >
        {m.nav.admin}
      </Link>
    </nav>
  );
}

/** 🌐 언어 고르기. 고르면 같은 화면의 그 언어판으로 이동한다 (고른 언어는 proxy 가 기억). */
function LanguagePicker({ path }: { path: string | null }) {
  const { locale, m } = useI18n();
  const ref = useRef<HTMLDetailsElement>(null);

  // 바깥을 누르면 닫기
  useEffect(() => {
    function close(event: MouseEvent) {
      if (ref.current?.open && !ref.current.contains(event.target as Node)) ref.current.open = false;
    }
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  function choose(next: Locale) {
    // 언어 코드를 붙인 주소로 이동하면 proxy 가 그 언어를 쿠키에 기억한다 (한국어는 /ko/... → /... 로 바뀜).
    const rest = path && path !== "/" ? path : "";
    if (ref.current) ref.current.open = false;
    // 화면 안 이동(router.push)을 쓰면 앞 언어로 미리 받아 둔 화면이 다시 보일 수 있어서, 페이지를 새로 불러온다.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- 언어를 바꿀 때는 일부러 새로 불러온다
    window.location.assign(`/${next}${rest}${window.location.search}`);
  }

  return (
    <details ref={ref} className="relative">
      <summary
        aria-label={m.nav.language}
        className="flex min-h-11 cursor-pointer list-none items-center gap-1 rounded-lg px-2 text-sm font-medium text-ink-muted hover:text-ink [&::-webkit-details-marker]:hidden"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
        </svg>
        <span className="hidden sm:inline">{LOCALE_NAMES[locale]}</span>
      </summary>
      <ul
        role="list"
        className="absolute end-0 top-full mt-2 grid max-h-[70vh] w-60 grid-cols-1 overflow-auto rounded-xl border border-line bg-surface p-1.5 shadow-[0_14px_32px_#22263522]"
      >
        {LOCALES.map((l) => (
          <li key={l}>
            <button
              type="button"
              lang={l}
              onClick={() => choose(l)}
              aria-current={l === locale ? "true" : undefined}
              className={cn(
                "flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-start text-[15px] hover:bg-raised",
                l === locale && "font-bold text-pink",
              )}
            >
              {LOCALE_NAMES[l]}
              {l === locale && <span aria-hidden>✓</span>}
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}
