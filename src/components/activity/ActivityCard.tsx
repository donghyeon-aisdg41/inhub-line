// 활동 사진 카드: 사진 3칸 + 수업 제목 + 장소·지역·날짜 + (있으면) 기관 후기
// 강사 상세 화면과 '수업 현장' 페이지에서 같이 쓴다.
"use client";

import Image from "next/image";
import { PhotoStrip } from "./PhotoStrip";
import { useI18n } from "@/i18n/client";
import { INTL_LOCALE, optionName } from "@/i18n/config";
import Link from "@/i18n/Link";
import type { PublicActivity } from "@/lib/data/activities";
import { formatYearMonth } from "@/lib/dates";
import { nameInitial } from "@/lib/initial";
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
              <span className="flex size-full items-center justify-center text-sm font-bold text-ink-muted">
                {nameInitial(a.instructor.nickname)}
              </span>
            )}
          </span>
          <span className="text-sm">
            <b>{a.instructor.nickname}</b>
            <span className="ms-1.5 text-ink-muted">{optionName(m.options.countries, a.instructor.nationality)}</span>
          </span>
        </Link>
      )}

      <PhotoStrip paths={a.photo_paths} title={a.title} />

      <div className="flex flex-col gap-1">
        <h3 className="text-lg leading-snug font-bold" lang="ko">
          {a.title}
        </h3>
        {meta && <p className="text-sm text-ink-muted">{meta}</p>}
      </div>

      {a.review && (
        <blockquote lang="ko" className="rounded-xl border-s-4 border-brand bg-surface px-4 py-3">
          <p className="text-base leading-relaxed">“{a.review}”</p>
          {a.review_by && <footer className="mt-1 text-sm text-ink-muted">— {a.review_by}</footer>}
        </blockquote>
      )}
    </article>
  );
}
