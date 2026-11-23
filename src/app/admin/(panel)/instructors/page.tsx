// 강사 프로필 목록: 공개 여부로 걸러 보기, 공개/비공개 바로 바꾸기
import { nameInitial } from "@/lib/initial";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { setInstructorVisibility } from "./actions";
import { ButtonLink } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Tag } from "@/components/ui/Tag";
import { cn } from "@/lib/cn";
import { COUNTRIES, FIELDS, labelOf } from "@/lib/constants/options";
import { listInstructorsForAdmin, type VisibilityFilter } from "@/lib/data/instructors";
import { photoUrl } from "@/lib/photos";

export const metadata: Metadata = { title: "강사 프로필" };

const FILTERS: { value: VisibilityFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "public", label: "공개" },
  { value: "private", label: "비공개" },
];

export default async function AdminInstructorsPage({ searchParams }: PageProps<"/admin/instructors">) {
  const params = await searchParams;
  const filter = FILTERS.some((f) => f.value === params.show) ? (params.show as VisibilityFilter) : "all";
  const saved = typeof params.saved === "string" ? params.saved : null;
  const deleted = params.deleted === "1";

  const instructors = await listInstructorsForAdmin(filter);

  return (
    <main className="mx-auto flex w-full max-w-screen-lg flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">강사 프로필</h1>
        <ButtonLink href="/admin/instructors/new">+ 새 강사</ButtonLink>
      </div>

      {saved && <Notice>‘{saved}’ 프로필을 저장했어요.</Notice>}
      {deleted && <Notice>프로필을 삭제했어요.</Notice>}

      <nav className="flex gap-2" aria-label="공개 여부로 걸러 보기">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={f.value === "all" ? "/admin/instructors" : `/admin/instructors?show=${f.value}`}
            aria-current={filter === f.value ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-bold",
              filter === f.value ? "bg-ink text-canvas" : "bg-surface text-ink-muted hover:text-ink",
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {instructors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <p className="font-bold">{filter === "all" ? "아직 등록된 강사가 없어요." : "해당하는 강사가 없어요."}</p>
          {filter === "all" && (
            <p className="mt-1 text-sm text-ink-muted">‘+ 새 강사’를 눌러 첫 프로필을 만들어 보세요.</p>
          )}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {instructors.map((instructor) => {
            const src = photoUrl(instructor.photo_path);
            return (
              <li key={instructor.id} className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
                <Link href={`/admin/instructors/${instructor.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-canvas">
                    {src ? (
                      <Image src={src} alt="" fill sizes="64px" className="object-cover" />
                    ) : (
                      <span className="flex size-full items-center justify-center text-xl font-bold text-ink-muted">
                        {nameInitial(instructor.nickname)}
                      </span>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col gap-1">
                    <p className="flex items-center gap-2">
                      <span className="truncate text-lg font-bold">{instructor.nickname}</span>
                      <span className="shrink-0 text-sm text-ink-muted">
                        {labelOf(COUNTRIES, instructor.nationality)}
                      </span>
                    </p>
                    {instructor.intro && <p className="truncate text-sm text-ink-muted">{instructor.intro}</p>}
                    <div className="flex flex-wrap gap-1">
                      {instructor.fields.slice(0, 3).map((f) => (
                        <Tag key={f} tone="brand" className="px-2 py-0.5 text-xs">
                          {labelOf(FIELDS, f)}
                        </Tag>
                      ))}
                    </div>
                  </div>
                </Link>

                <form action={setInstructorVisibility} className="shrink-0">
                  <input type="hidden" name="id" value={instructor.id} />
                  <input type="hidden" name="is_public" value={String(!instructor.is_public)} />
                  {/* 켜기/끄기 스위치: 누르면 바로 공개 ↔ 비공개 */}
                  <button
                    type="submit"
                    role="switch"
                    aria-checked={instructor.is_public}
                    aria-label={`${instructor.nickname} 사이트에 공개`}
                    title={instructor.is_public ? "눌러서 비공개로 바꾸기" : "눌러서 공개로 바꾸기"}
                    className="flex flex-col items-center gap-1"
                  >
                    <span
                      className={cn(
                        "relative inline-flex h-7 w-12 items-center rounded-full transition-colors",
                        instructor.is_public ? "bg-brand" : "bg-line",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-block size-5 rounded-full bg-white shadow transition-transform",
                          instructor.is_public ? "translate-x-6" : "translate-x-1",
                        )}
                      />
                    </span>
                    <span className={cn("text-xs font-bold", instructor.is_public ? "text-brand" : "text-ink-muted")}>
                      {instructor.is_public ? "공개" : "비공개"}
                    </span>
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
