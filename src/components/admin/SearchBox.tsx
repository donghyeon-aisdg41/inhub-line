// 관리자 목록 검색칸. 자바스크립트 없이 주소(?q=)로 검색한다. 다른 걸러 보기 조건은 숨은 칸으로 유지.
import Link from "next/link";

export function SearchBox({
  basePath,
  q,
  placeholder,
  keep = {},
}: {
  basePath: string;
  q: string | null;
  placeholder: string;
  /** 검색해도 유지할 조건 (예: status, job) */
  keep?: Record<string, string | null | undefined>;
}) {
  const clearParams = new URLSearchParams(Object.entries(keep).filter((e): e is [string, string] => !!e[1]));
  const clearHref = clearParams.toString() ? `${basePath}?${clearParams}` : basePath;

  return (
    <form action={basePath} role="search" className="flex gap-2">
      {Object.entries(keep).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <input
        type="search"
        name="q"
        defaultValue={q ?? ""}
        placeholder={placeholder}
        aria-label="검색어"
        className="min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-4 text-base focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none"
      />
      <button type="submit" className="min-h-11 shrink-0 rounded-xl bg-ink px-4 text-sm font-bold text-canvas">
        찾기
      </button>
      {q && (
        <Link href={clearHref} className="flex min-h-11 shrink-0 items-center px-2 text-sm text-ink-muted hover:underline">
          지우기
        </Link>
      )}
    </form>
  );
}
