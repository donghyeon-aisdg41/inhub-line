// 활동 사진 카드: 사진 3칸 + 수업 제목 + 장소·지역·날짜 + (있으면) 기관 후기
// 강사 상세 화면과 '수업 현장' 페이지에서 같이 쓴다.
import Image from "next/image";
import Link from "next/link";
import { PhotoStrip } from "./PhotoStrip";
import { COUNTRIES, REGIONS, labelOf } from "@/lib/constants/options";
import type { PublicActivity } from "@/lib/data/activities";
import { nameInitial } from "@/lib/initial";
import { photoUrl } from "@/lib/photos";

/** '2026-10-15' → '2026년 10월' */
function yearMonth(date: string | null) {
  if (!date) return null;
  const [y, m] = date.split("-");
  return `${y}년 ${Number(m)}월`;
}

export function ActivityCard({ activity: a, showInstructor = false }: { activity: PublicActivity; showInstructor?: boolean }) {
  const meta = [a.place, a.region && labelOf(REGIONS, a.region), yearMonth(a.activity_date)].filter(Boolean).join(" · ");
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
            <span className="ml-1.5 text-ink-muted">{labelOf(COUNTRIES, a.instructor.nationality)}</span>
          </span>
        </Link>
      )}

      <PhotoStrip paths={a.photo_paths} title={a.title} />

      <div className="flex flex-col gap-1">
        <h3 className="text-lg leading-snug font-bold">{a.title}</h3>
        {meta && <p className="text-sm text-ink-muted">{meta}</p>}
      </div>

      {a.review && (
        <blockquote className="rounded-xl border-l-4 border-brand bg-surface px-4 py-3">
          <p className="text-base leading-relaxed">“{a.review}”</p>
          {a.review_by && <footer className="mt-1 text-sm text-ink-muted">— {a.review_by}</footer>}
        </blockquote>
      )}
    </article>
  );
}
