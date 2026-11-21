// 수업 현장 모아보기: 위쪽에 강사 동그라미 줄, 아래에 활동 사진 카드.
// 강사를 누르면 주소에 ?instructor=아이디 가 붙고 그 강사의 활동만 보인다.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ActivityCard } from "@/components/activity/ActivityCard";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { listPublicActivities, type PublicActivity } from "@/lib/data/activities";
import { nameInitial } from "@/lib/initial";
import { photoUrl } from "@/lib/photos";

export const metadata: Metadata = {
  title: "수업 현장",
  description: "아시안허브 이주민 강사들이 다녀온 다문화 수업 현장 사진과 기관 후기를 모았어요.",
};

export default function ActivitiesPage({ searchParams }: PageProps<"/activities">) {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-8">
      <section className="flex flex-col gap-1">
        <p className="text-sm font-bold text-brand">수업 현장</p>
        <h1 className="text-2xl leading-snug font-bold">강사들이 다녀온 수업을 사진으로 만나 보세요</h1>
        <p className="text-base text-ink-muted">아시안허브 이주민 강사들의 실제 수업 모습과 기관 후기예요.</p>
      </section>

      <Suspense fallback={<p className="py-8 text-center text-ink-muted">사진을 불러오는 중…</p>}>
        {searchParams.then(({ instructor }) => (
          <Activities selected={typeof instructor === "string" ? instructor : undefined} />
        ))}
      </Suspense>

      <Card className="flex flex-col items-start gap-3">
        <p className="font-bold">우리 기관에도 이런 수업이 필요하다면</p>
        <p className="text-sm text-ink-muted">몇 가지 질문에 답하면 맞는 강사를 추천해 드려요.</p>
        <ButtonLink href="/find">맞춤 강사 찾기</ButtonLink>
      </Card>
    </main>
  );
}

async function Activities({ selected }: { selected?: string }) {
  const all = await listPublicActivities();

  if (all.length === 0) {
    return <Card className="text-center text-ink-muted">아직 올라온 수업 사진이 없어요. 곧 채워질 예정이에요!</Card>;
  }

  // 활동이 있는 강사들 (최근 활동 순)
  const instructors = [...new Map(all.map((a) => [a.instructor.id, a.instructor])).values()];
  const current = instructors.find((i) => i.id === selected);
  const shown = current ? all.filter((a) => a.instructor_id === current.id) : all;

  return (
    <>
      <nav aria-label="강사별로 보기" className="-mx-4 overflow-x-auto px-4 pb-1">
        <ul className="flex w-max gap-4">
          <li>
            <InstructorChip href="/activities" label="전체" active={!current} />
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
          {current.nickname} 강사 프로필 보기 →
        </Link>
      )}

      <ul className="flex flex-col gap-10">
        {shown.map((a: PublicActivity) => (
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
          <span className="text-xl font-bold text-ink-muted">{label === "전체" ? "ALL" : nameInitial(label)}</span>
        )}
      </span>
      <span className={cn("w-full truncate text-center text-sm", active ? "font-bold text-ink" : "text-ink-muted")}>{label}</span>
    </Link>
  );
}
