// 관리자 목록 아래쪽 쪽 넘기기 (한 쪽에 20개)
import Link from "next/link";
import { hrefWith } from "@/components/admin/FilterChips";

export function Pagination({
  basePath,
  page,
  pageCount,
  total,
  query,
}: {
  basePath: string;
  page: number;
  pageCount: number;
  total: number;
  /** 지금 걸러 보기 조건 (쪽을 넘겨도 유지) */
  query: Record<string, string | null | undefined>;
}) {
  if (pageCount <= 1) return <p className="text-center text-sm text-ink-muted">모두 {total}개</p>;
  const link = "flex min-h-11 items-center rounded-xl border border-line bg-surface px-4 text-sm font-bold hover:border-brand";
  const to = (p: number) => hrefWith(basePath, query, { page: p > 1 ? String(p) : null });

  return (
    <nav className="flex items-center justify-center gap-3" aria-label="쪽 넘기기">
      {page > 1 ? <Link href={to(page - 1)} className={link}>← 이전</Link> : <span className={`${link} opacity-40`}>← 이전</span>}
      <span className="text-sm text-ink-muted">
        {page} / {pageCount}쪽 · 모두 {total}개
      </span>
      {page < pageCount ? <Link href={to(page + 1)} className={link}>다음 →</Link> : <span className={`${link} opacity-40`}>다음 →</span>}
    </nav>
  );
}
