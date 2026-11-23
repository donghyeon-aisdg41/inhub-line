"use client";

// 게시판 위쪽 걸러 보기 버튼 3개(분야·지역·대상). 누르면 펼쳐지고, 체크하면 바로 목록이 바뀐다. (조원 디자인)
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";
import type { Messages } from "@/i18n/messages/ko";
import { cn } from "@/lib/cn";
import { FIELDS, REGIONS, TARGETS, type Option } from "@/lib/constants/options";

type Key = "field" | "region" | "target";
type Filter = Record<Key, string[]>;

const GROUPS: { key: Key; options: readonly Option[]; labels: keyof Messages["options"] }[] = [
  { key: "field", options: FIELDS, labels: "fields" },
  { key: "region", options: REGIONS, labels: "regions" },
  { key: "target", options: TARGETS, labels: "targets" },
];

export default function JobFilters({ initial }: { initial: Filter }) {
  const router = useRouter();
  const { m, path } = useI18n();
  const [filter, setFilter] = useState<Filter>(initial);
  const [pending, startTransition] = useTransition();
  const rootRef = useRef<HTMLDivElement>(null);

  // 바깥을 누르면 열린 메뉴를 닫는다
  useEffect(() => {
    function close(event: MouseEvent) {
      rootRef.current?.querySelectorAll("details[open]").forEach((d) => {
        if (!d.contains(event.target as Node)) d.removeAttribute("open");
      });
    }
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  function apply(next: Filter) {
    setFilter(next);
    const q = new URLSearchParams();
    (Object.keys(next) as Key[]).forEach((k) => next[k].forEach((v) => q.append(k, v)));
    const qs = q.toString();
    startTransition(() => router.replace(path(qs ? `/jobs?${qs}` : "/jobs"), { scroll: false }));
  }

  const toggle = (key: Key, value: string) =>
    apply({ ...filter, [key]: filter[key].includes(value) ? filter[key].filter((v) => v !== value) : [...filter[key], value] });

  const any = filter.field.length + filter.region.length + filter.target.length > 0;

  return (
    <div ref={rootRef} className="relative z-10 flex flex-wrap items-center gap-2 sm:gap-2.5" aria-busy={pending}>
      {GROUPS.map((g) => {
        const chosen = filter[g.key];
        const label = m.jobs.filters[g.key];
        const names: Record<string, string> = m.options[g.labels];
        const summary =
          chosen.length === 0 ? label : chosen.length === 1 ? (names[chosen[0]] ?? chosen[0]) : `${label} ${chosen.length}`;
        return (
          <details key={g.key} className="group relative min-w-0 flex-1 sm:min-w-[150px] sm:flex-none">
            <summary
              className={cn(
                "flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-full border bg-surface px-3 py-2.5 text-[13px] font-semibold sm:gap-5 sm:px-4 sm:text-[15px] [&::-webkit-details-marker]:hidden",
                chosen.length ? "border-brand text-brand" : "border-line",
                "group-open:border-brand",
                // 목록을 바꾸는 중에는 버튼만 살짝 흐리게 (펼친 메뉴까지 흐려지면 뒤 글자가 비쳐 보인다)
                pending && "opacity-70",
              )}
            >
              <span className="truncate">{summary}</span>
              <span aria-hidden className="mt-[-4px] size-2 shrink-0 rotate-45 border-r-[1.5px] border-b-[1.5px] border-current group-open:mt-1 group-open:rotate-[225deg]" />
            </summary>
            <div className="fixed inset-x-4 mt-2 max-h-[50vh] overflow-auto rounded-xl border border-line bg-[#242424] p-1.5 shadow-[0_14px_32px_#0007] sm:absolute sm:inset-x-auto sm:start-0 sm:top-full sm:max-h-[340px] sm:w-[280px]">
              <button
                type="button"
                onClick={() => apply({ ...filter, [g.key]: [] })}
                aria-pressed={chosen.length === 0}
                className="w-full border-b border-line px-3 py-2.5 text-start text-[13px] text-ink-muted aria-pressed:text-brand"
              >
                {fmt(m.jobs.filters.all, { label })}
              </button>
              {g.options.map((o) => {
                const on = chosen.includes(o.value);
                return (
                  <label
                    key={o.value}
                    className="flex cursor-pointer items-center gap-3 border-b border-white/5 px-3 py-3 text-[15px] last:border-b-0 hover:bg-white/[0.03]"
                  >
                    <input type="checkbox" checked={on} onChange={() => toggle(g.key, o.value)} className="peer sr-only" />
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-6 shrink-0 place-items-center rounded-full border-[1.5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand",
                        on ? "border-brand bg-brand text-on-brand" : "border-[#9ba39d] text-[#9ba39d]",
                      )}
                    >
                      <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M2.5 6.2 5 8.6l4.6-5" />
                      </svg>
                    </span>
                    {names[o.value] ?? o.label}
                  </label>
                );
              })}
            </div>
          </details>
        );
      })}
      {any && (
        <button
          type="button"
          onClick={() => apply({ field: [], region: [], target: [] })}
          className="px-1 py-2 text-[13px] text-ink-muted hover:text-ink"
        >
          {m.jobs.filters.reset}
        </button>
      )}
    </div>
  );
}
