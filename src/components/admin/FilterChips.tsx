// 걸러 보기 버튼 줄 (전체 / 공개 / 비공개 …). 관리자 목록 화면 공용.
import Link from "next/link";
import { cn } from "@/lib/cn";

export type Chip = { href: string; label: string; active: boolean; count?: number };

export function FilterChips({ chips, label }: { chips: Chip[]; label: string }) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label={label}>
      {chips.map((chip) => (
        <Link
          key={chip.label}
          href={chip.href}
          aria-current={chip.active ? "page" : undefined}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-bold",
            chip.active ? "bg-ink text-canvas" : "bg-surface text-ink-muted hover:text-ink",
          )}
        >
          {chip.label}
          {chip.count !== undefined && <span className="ml-1 font-medium opacity-70">{chip.count}</span>}
        </Link>
      ))}
    </nav>
  );
}

/** 지금 주소의 조건을 유지한 채 일부만 바꾼 주소. 값이 null 이면 그 조건을 뺀다. page 는 항상 1쪽으로. */
export function hrefWith(basePath: string, current: Record<string, string | null | undefined>, change: Record<string, string | null>) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...current, ...change, page: change.page ?? null })) {
    if (v) params.set(k, v);
  }
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}
