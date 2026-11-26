// 활동 사진 카드: 대표 사진 + 수업 제목 + 장소·지역·날짜 + (있으면) 기관 후기
// 강사 상세 화면과 '수업 현장' 페이지에서 같이 쓴다.
"use client";

import Image from "next/image";
import { PhotoStrip } from "./PhotoStrip";
import { useI18n } from "@/i18n/client";
import { INTL_LOCALE, optionName } from "@/i18n/config";
import Link from "@/i18n/Link";
import type { PublicActivity } from "@/lib/data/activities";
import { formatYearMonth } from "@/lib/dates";
import { CountryArt } from "@/components/instructor/CountryArt";
import { photoUrl } from "@/lib/photos";

export function ActivityCard({ activity: a, showInstructor = false }: { activity: PublicActivity; showInstructor?: boolean }) {
  const { locale, m } = useI18n();
  const meta = [a.place, optionName(m.options.regions, a.region), formatYearMonth(a.activity_date, INTL_LOCALE[locale])]
    .filter(Boolean)
    .join(" · ");
  const avatar = photoUrl(a.instructor.photo_path);

  return (
    <article className="flex flex-col gap-3">
      {showInstructor && (
        <Link href={`/instructors/${a.instructor.id}`} className="flex w-fit items-center gap-2.5 hover:underline">
          <span className="relative size-9 shrink-0 overflow-hidden rounded-full bg-raised">
            {avatar ? (
              <Image src={avatar} alt="" fill sizes="36px" className="object-cover" />
            ) : (
              <CountryArt country={a.instructor.nationality} name={a.instructor.nickname} />
            )}
          </span>
          <span className="min-w-0 text-xs sm:text-sm">
            <b>{a.instructor.nickname}</b>
            <span className="ms-1.5 text-ink-muted">{optionName(m.options.countries, a.instructor.nationality)}</span>
          </span>
        </Link>
      )}

      <PhotoStrip paths={a.photo_paths} title={a.title} />

      <div className="flex flex-col gap-1">
        <h3 className="text-[15px] leading-snug font-bold sm:text-lg" lang="ko">
          {a.title}
        </h3>
        {meta && <p className="text-xs text-ink-muted sm:text-sm">{meta}</p>}
      </div>

      {a.review && (
        <blockquote lang="ko" className="rounded-xl border-s-4 border-brand bg-surface px-3 py-2.5 sm:px-4 sm:py-3">
          <p className="text-sm leading-relaxed sm:text-base">“{a.review}”</p>
          {a.review_by && <footer className="mt-1 text-xs text-ink-muted sm:text-sm">— {a.review_by}</footer>}
        </blockquote>
      )}
    </article>
  );
}
