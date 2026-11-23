// 메인 화면 둘러보기 칸 (숨고 첫 화면 참고): 질문 없이 바로 탐색
//   1) 수업 분야 버튼  2) 나라별 강사  3) 추천 강사 (옆으로 넘기기)  4) 최근 수업 현장 (옆으로 넘기기)
import Image from "next/image";
import type { ReactNode } from "react";
import { InstructorTile } from "@/components/instructor/InstructorTile";
import { fmt, optionName } from "@/i18n/config";
import Link from "@/i18n/Link";
import { getI18n } from "@/i18n/server";
import { localizeAll } from "@/lib/localize";
import { FIELDS } from "@/lib/constants/options";
import { listPublicActivities } from "@/lib/data/activities";
import { listBrowseInstructors } from "@/lib/data/browse";
import { FIELD_ICONS, flagEmoji } from "@/lib/flags";
import { photoUrl } from "@/lib/photos";

/** 1) 수업 분야 버튼 (데이터 없이 바로 그린다) */
export async function FieldGrid() {
  const { m } = await getI18n();
  return (
    <Section title={m.home.browse.fieldsTitle}>
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {FIELDS.map((f) => (
          <li key={f.value}>
            <Link
              href={`/instructors?field=${f.value}`}
              className="flex h-full flex-col items-center gap-1.5 rounded-2xl px-1 py-3 text-center transition-colors hover:bg-surface"
            >
              <span aria-hidden className="flex size-14 items-center justify-center rounded-2xl bg-surface text-3xl">
                {FIELD_ICONS[f.value]}
              </span>
              <span className="text-[13px] leading-tight font-medium break-keep">{optionName(m.options.fields, f.value)}</span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            href="/instructors"
            className="flex h-full flex-col items-center gap-1.5 rounded-2xl px-1 py-3 text-center transition-colors hover:bg-surface"
          >
            <span aria-hidden className="flex size-14 items-center justify-center rounded-2xl bg-surface text-2xl font-bold text-green">
              ›
            </span>
            <span className="text-[13px] leading-tight font-medium break-keep">{m.home.browse.browseAll}</span>
          </Link>
        </li>
      </ul>
    </Section>
  );
}

/** 2·3) 나라별 강사 + 추천 강사 */
export async function InstructorRows() {
  const [{ locale, m }, rows] = await Promise.all([getI18n(), listBrowseInstructors()]);
  const instructors = localizeAll(rows, locale); // 관리자가 쓴 글은 자동 번역본으로
  if (instructors.length === 0) return null;
  const t = m.home.browse;

  const byCountry = new Map<string, number>();
  instructors.forEach((i) => byCountry.set(i.nationality, (byCountry.get(i.nationality) ?? 0) + 1));
  const countries = [...byCountry.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <>
      <Section title={t.countriesTitle}>
        <Scroller>
          {countries.map(([code, count]) => (
            <li key={code} className="shrink-0">
              <Link
                href={`/instructors?country=${code}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-bold whitespace-nowrap hover:border-green"
              >
                <span aria-hidden className="text-lg">
                  {flagEmoji(code)}
                </span>
                {optionName(m.options.countries, code)}
                <span className="font-medium text-ink-muted">{fmt(t.countryCount, { n: count })}</span>
              </Link>
            </li>
          ))}
        </Scroller>
      </Section>

      <Section title={t.recommendedTitle} sub={t.recommendedSub} moreHref="/instructors" moreLabel={t.seeMore}>
        <Scroller>
          {instructors.slice(0, 10).map((i) => (
            <li key={i.id} className="w-[44%] shrink-0 snap-start sm:w-56">
              <InstructorTile instructor={i} />
            </li>
          ))}
        </Scroller>
      </Section>
    </>
  );
}

/** 4) 최근 수업 현장 */
export async function ActivityRow() {
  const [{ locale, m }, rows] = await Promise.all([getI18n(), listPublicActivities()]);
  const activities = localizeAll(rows, locale);
  if (activities.length === 0) return null;
  const t = m.home.browse;

  return (
    <Section title={t.activitiesTitle} moreHref="/activities" moreLabel={t.seeMore}>
      <Scroller>
        {activities.slice(0, 10).map((a) => (
          <li key={a.id} className="w-[70%] shrink-0 snap-start sm:w-72">
            <Link href={`/activities?instructor=${a.instructor.id}`} className="group flex flex-col gap-2">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-raised">
                <Image
                  src={photoUrl(a.photo_paths[0])!}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 288px, 70vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <p className="line-clamp-2 text-base leading-snug font-bold" lang="ko">
                {a.title}
              </p>
              <p className="truncate text-sm text-ink-muted">
                {flagEmoji(a.instructor.nationality)} {a.instructor.nickname}
                {a.region && ` · ${optionName(m.options.regions, a.region)}`}
              </p>
            </Link>
          </li>
        ))}
      </Scroller>
    </Section>
  );
}

function Section({
  title,
  sub,
  moreHref,
  moreLabel,
  children,
}: {
  title: string;
  sub?: string;
  moreHref?: string;
  moreLabel?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-xl font-extrabold">{title}</h2>
          {sub && <p className="text-sm text-ink-muted">{sub}</p>}
        </div>
        {moreHref && (
          <Link href={moreHref} className="shrink-0 text-sm font-medium text-ink-muted hover:text-ink">
            {moreLabel} <span aria-hidden className="inline-block rtl:-scale-x-100">›</span>
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

/** 옆으로 넘기는 줄 (휴대폰에서 손가락으로 밀기) */
function Scroller({ children }: { children: ReactNode }) {
  return <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">{children}</ul>;
}

/** 데이터를 불러오는 동안 보이는 회색 자리 */
export function RowSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3">
      <div className="h-6 w-40 rounded bg-surface" />
      <div className="flex gap-3 overflow-hidden">
        {[0, 1, 2].map((n) => (
          <div key={n} className="aspect-[4/5] w-[44%] shrink-0 rounded-2xl bg-surface sm:w-56" />
        ))}
      </div>
    </div>
  );
}
