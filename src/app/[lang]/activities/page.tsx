// 수업 현장 모아보기: 위쪽에 강사 동그라미 줄, 아래에 활동 사진 카드.
// 강사를 누르면 주소에 ?instructor=아이디 가 붙고 그 강사의 활동만 보인다.
import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { ActivityCard } from "@/components/activity/ActivityCard";
import { KoreanContentNote } from "@/components/layout/KoreanContentNote";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { fmt } from "@/i18n/config";
import Link from "@/i18n/Link";
import { getI18n } from "@/i18n/server";
import { localizeAll } from "@/lib/localize";
import { cn } from "@/lib/cn";
import { listPublicActivities } from "@/lib/data/activities";
import { nameInitial } from "@/lib/initial";
import { photoUrl } from "@/lib/photos";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.activities.metaTitle, description: m.activities.metaDescription };
}

export default async function ActivitiesPage({ searchParams }: PageProps<"/[lang]/activities">) {
  const { m } = await getI18n();
  const t = m.activities;
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-8">
      <section className="flex flex-col gap-1">
        <p className="text-sm font-bold text-brand">{t.eyebrow}</p>
        <h1 className="text-2xl leading-snug font-bold">{t.title}</h1>
        <p className="text-base text-ink-muted">{t.intro}</p>
      </section>

      <Suspense fallback={<p className="py-8 text-center text-ink-muted">{t.loading}</p>}>
        {searchParams.then(({ instructor }) => (
          <Activities selected={typeof instructor === "string" ? instructor : undefined} />
        ))}
      </Suspense>

      <Card className="flex flex-col items-start gap-3">
        <p className="font-bold">{t.ctaTitle}</p>
        <p className="text-sm text-ink-muted">{t.ctaBody}</p>
        <ButtonLink href="/find">{t.ctaButton}</ButtonLink>
      </Card>
    </main>
  );
}

async function Activities({ selected }: { selected?: string }) {
  const [{ locale, m }, rows] = await Promise.all([getI18n(), listPublicActivities()]);
  const all = localizeAll(rows, locale); // 관리자가 쓴 글은 자동 번역본으로
  const t = m.activities;

  if (all.length === 0) {
    return <Card className="text-center text-ink-muted">{t.empty}</Card>;
  }

  // 활동이 있는 강사들 (최근 활동 순)
  const instructors = [...new Map(all.map((a) => [a.instructor.id, a.instructor])).values()];
  const current = instructors.find((i) => i.id === selected);
  const shown = current ? all.filter((a) => a.instructor_id === current.id) : all;

  return (
    <>
      <nav aria-label={t.byInstructor} className="-mx-4 overflow-x-auto px-4 pb-1">
        <ul className="flex w-max gap-4">
          <li>
            <InstructorChip href="/activities" label={t.all} active={!current} />
          </li>
          {instructors.map((i) => (
            <li key={i.id}>
              <InstructorChip
                href={`/activities?instructor=${i.id}`}
                label={i.nickname}
                photo={i.photo_path}
                active={current?.id === i.id}
              />
            </li>
          ))}
        </ul>
      </nav>

      {current && (
        <Link href={`/instructors/${current.id}`} className="w-fit text-sm font-bold text-brand hover:underline">
          {fmt(t.viewProfile, { name: current.nickname })}
        </Link>
      )}

      <KoreanContentNote />

      <ul className="flex flex-col gap-10">
        {shown.map((a) => (
          <li key={a.id}>
            <ActivityCard activity={a} showInstructor={!current} />
          </li>
        ))}
      </ul>
    </>
  );
}

function InstructorChip({ href, label, photo, active }: { href: string; label: string; photo?: string | null; active: boolean }) {
  const src = photoUrl(photo);
  const isAll = photo === undefined;
  return (
    <Link
      href={href}
      replace
      scroll={false}
      aria-current={active ? "page" : undefined}
      className="flex w-[76px] flex-col items-center gap-1.5"
    >
      <span
        className={cn(
          "relative flex size-[68px] items-center justify-center overflow-hidden rounded-full border-[3px] bg-raised",
          active ? "border-brand" : "border-transparent",
        )}
      >
        {src ? (
          <Image src={src} alt="" fill sizes="68px" className="object-cover" />
        ) : (
          <span className="text-xl font-bold text-ink-muted">{isAll ? "ALL" : nameInitial(label)}</span>
        )}
      </span>
      <span className={cn("w-full truncate text-center text-sm", active ? "font-bold text-ink" : "text-ink-muted")}>{label}</span>
    </Link>
  );
}
