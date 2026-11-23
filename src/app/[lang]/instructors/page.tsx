// 강사 둘러보기: 질문 없이 분야·나라·대상·지역 버튼으로 바로 걸러 보는 강사 목록.
// 메인 화면의 카테고리·나라 버튼이 이 페이지로 온다 (예: /instructors?field=book_concert, /instructors?country=VN).
// 더 정확하게 찾으려면 맨 아래 '맞춤 질문으로 찾기' (/find).
import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { InstructorTile } from "@/components/instructor/InstructorTile";
import { KoreanContentNote } from "@/components/layout/KoreanContentNote";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { fmt, optionName } from "@/i18n/config";
import Link from "@/i18n/Link";
import type { Messages } from "@/i18n/messages/ko";
import { getI18n } from "@/i18n/server";
import { localizeAll } from "@/lib/localize";
import { cn } from "@/lib/cn";
import { COUNTRIES, FIELDS, REGIONS, TARGETS, type Option } from "@/lib/constants/options";
import { listBrowseInstructors } from "@/lib/data/browse";
import { FIELD_ICONS, flagEmoji } from "@/lib/flags";

type Key = "field" | "country" | "target" | "region";
type Filter = Partial<Record<Key, string>>;

const GROUPS: { key: Key; options: readonly Option[]; labels: keyof Messages["options"] }[] = [
  { key: "field", options: FIELDS, labels: "fields" },
  { key: "country", options: COUNTRIES, labels: "countries" },
  { key: "target", options: TARGETS, labels: "targets" },
  { key: "region", options: REGIONS, labels: "regions" },
];

function parseFilter(params: Record<string, string | string[] | undefined>): Filter {
  const filter: Filter = {};
  for (const g of GROUPS) {
    const v = params[g.key];
    if (typeof v === "string" && g.options.some((o) => o.value === v)) filter[g.key] = v;
  }
  return filter;
}

/** 지금 조건에서 key 하나만 바꾼 주소 (value 가 없으면 그 조건을 뺀다) */
function hrefWith(filter: Filter, key: Key, value?: string) {
  const next = { ...filter, [key]: value };
  const q = new URLSearchParams();
  (Object.keys(next) as Key[]).forEach((k) => next[k] && q.set(k, next[k]!));
  const qs = q.toString();
  return qs ? `/instructors?${qs}` : "/instructors";
}

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.browse.metaTitle };
}

export default async function BrowseInstructorsPage({ searchParams }: PageProps<"/[lang]/instructors">) {
  const { m } = await getI18n();
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-6 sm:py-8">
      <section className="flex flex-col gap-1">
        <h1 className="text-2xl font-extrabold">{m.browse.metaTitle}</h1>
        <p className="text-base text-ink-muted">{m.browse.intro}</p>
      </section>

      <Suspense fallback={<p className="py-8 text-center text-ink-muted">{m.browse.loading}</p>}>
        {searchParams.then((params) => (
          <Browse filter={parseFilter(params)} />
        ))}
      </Suspense>
    </main>
  );
}

async function Browse({ filter }: { filter: Filter }) {
  const [{ locale, m }, rows] = await Promise.all([getI18n(), listBrowseInstructors()]);
  const all = localizeAll(rows, locale); // 관리자가 쓴 글은 자동 번역본으로
  const t = m.browse;
  const shown = all.filter(
    (i) =>
      (!filter.field || i.fields.includes(filter.field)) &&
      (!filter.country || i.nationality === filter.country) &&
      (!filter.target || i.targets.includes(filter.target)) &&
      (!filter.region || i.regions.includes(filter.region)),
  );
  // 나라 버튼은 강사가 있는 나라만
  const countries = new Set(all.map((i) => i.nationality));
  const any = Object.values(filter).some(Boolean);

  return (
    <>
      <div className="flex flex-col gap-3">
        {GROUPS.map((g) => {
          const labels: Record<string, string> = m.options[g.labels];
          const options = g.key === "country" ? g.options.filter((o) => countries.has(o.value)) : g.options;
          if (options.length === 0) return null;
          return (
            <nav key={g.key} aria-label={t.filters[g.key]} className="flex items-center gap-2">
              <span className="w-12 shrink-0 text-sm font-bold text-ink-muted">{t.filters[g.key]}</span>
              <ul className="-me-4 flex gap-2 overflow-x-auto pe-4 pb-1 [scrollbar-width:none]">
                <li>
                  <Chip href={hrefWith(filter, g.key)} active={!filter[g.key]}>
                    {t.all}
                  </Chip>
                </li>
                {options.map((o) => (
                  <li key={o.value}>
                    <Chip href={hrefWith(filter, g.key, o.value)} active={filter[g.key] === o.value}>
                      {g.key === "field" && <span aria-hidden>{FIELD_ICONS[o.value]} </span>}
                      {g.key === "country" && <span aria-hidden>{flagEmoji(o.value)} </span>}
                      {optionName(labels, o.value)}
                    </Chip>
                  </li>
                ))}
              </ul>
            </nav>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 text-sm text-ink-muted">
        <span>{fmt(t.count, { n: shown.length })}</span>
        {any && (
          <Link href="/instructors" scroll={false} className="font-bold hover:text-ink">
            {t.reset}
          </Link>
        )}
      </div>

      {shown.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 py-10 text-center">
          <p className="text-lg font-bold">{t.empty}</p>
          <p className="text-ink-muted">{t.emptySub}</p>
        </Card>
      ) : (
        <>
          <KoreanContentNote />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {shown.map((i) => (
              <li key={i.id}>
                <InstructorTile instructor={i} />
              </li>
            ))}
          </ul>
        </>
      )}

      <Card className="mt-2 flex flex-col items-start gap-3 border-brand/40">
        <p className="text-lg font-bold">{t.findTitle}</p>
        <p className="text-sm text-ink-muted">{t.findBody}</p>
        <ButtonLink href="/find">{t.findCta}</ButtonLink>
      </Card>
    </>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      replace
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-flex min-h-10 items-center rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors",
        active ? "border-brand bg-brand-soft font-bold text-brand" : "border-line bg-surface hover:border-brand",
      )}
    >
      {children}
    </Link>
  );
}
