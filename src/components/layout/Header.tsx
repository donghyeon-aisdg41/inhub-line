import Link from "next/link";

const NAV = [
  { href: "/find", label: "강사 찾기" },
  { href: "/jobs", label: "일자리 찾기" },
] as const;

export default function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-screen-md items-center justify-between px-4">
        <Link href="/" className="flex items-baseline gap-2" aria-label="InHub 처음 화면">
          <span className="text-xl font-bold text-brand">InHub</span>
          <span className="hidden text-sm text-ink-muted sm:inline">아시안허브 강사 연결</span>
        </Link>
        <nav className="flex items-center gap-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-base font-medium text-ink hover:bg-canvas"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
