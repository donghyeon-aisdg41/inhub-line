"use client";

// 둘러보기용 강사 카드 (세로형): 큰 사진 + 국기·나라 → 이름 → 한 줄 소개 → 분야 칩. 메인 추천 줄과 강사 둘러보기 페이지에서 쓴다.
import Image from "next/image";
import { useI18n } from "@/i18n/client";
import { fmt, optionName } from "@/i18n/config";
import Link from "@/i18n/Link";
import type { BrowseInstructor } from "@/lib/data/browse";
import { flagEmoji } from "@/lib/flags";
import { nameInitial } from "@/lib/initial";
import { photoUrl } from "@/lib/photos";

export function InstructorTile({ instructor: i }: { instructor: BrowseInstructor }) {
  const { m } = useI18n();
  const src = photoUrl(i.photo_path ?? i.coverPath);

  return (
    <Link
      href={`/instructors/${i.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-brand"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-raised">
        {src ? (
          <Image
            src={src}
            alt={fmt(m.result.photoAlt, { name: i.nickname })}
            fill
            sizes="(min-width: 640px) 240px, 45vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-5xl font-bold text-ink-muted">
            {nameInitial(i.nickname)}
          </span>
        )}
        <span className="absolute start-2 top-2 rounded-full bg-black/70 px-2.5 py-1 text-xs font-bold text-white">
          {flagEmoji(i.nationality)} {optionName(m.options.countries, i.nationality)}
        </span>
        {i.activityCount > 0 && (
          <span className="absolute start-2 bottom-2 rounded-full bg-green px-2.5 py-1 text-xs font-bold text-on-brand">
            {fmt(m.browse.classes, { n: i.activityCount })}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="truncate text-base font-bold">{i.nickname}</p>
        {i.intro && (
          <p className="line-clamp-2 text-sm leading-snug text-ink-muted" lang="ko">
            {i.intro}
          </p>
        )}
        {i.fields.length > 0 && (
          <p className="mt-auto truncate pt-1 text-xs font-bold text-brand">
            {i.fields
              .slice(0, 2)
              .map((f) => optionName(m.options.fields, f))
              .join(" · ")}
          </p>
        )}
      </div>
    </Link>
  );
}
