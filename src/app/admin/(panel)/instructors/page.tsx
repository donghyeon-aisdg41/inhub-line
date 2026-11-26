// 강사 프로필 목록: 공개 여부·보관함으로 걸러 보기, 검색, 공개/비공개 바로 바꾸기
import { CountryArt } from "@/components/instructor/CountryArt";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { restoreInstructor, setInstructorVisibility } from "./actions";
import { FilterChips, hrefWith } from "@/components/admin/FilterChips";
import { Pagination } from "@/components/admin/Pagination";
import { SearchBox } from "@/components/admin/SearchBox";
import { ButtonLink } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Tag } from "@/components/ui/Tag";
import { cn } from "@/lib/cn";
import { COUNTRIES, FIELDS, labelOf } from "@/lib/constants/options";
import { parsePage, parseSearch } from "@/lib/data/admin-list";
import { listInstructorIdsWithPhone, listInstructorsForAdmin, type VisibilityFilter } from "@/lib/data/instructors";
import { photoUrl } from "@/lib/photos";
import { isUuid } from "@/lib/validation";

export const metadata: Metadata = { title: "강사 프로필" };

const BASE = "/admin/instructors";

const FILTERS: { value: VisibilityFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "public", label: "공개" },
  { value: "private", label: "비공개" },
  { value: "archived", label: "보관함" },
];

export default async function AdminInstructorsPage({ searchParams }: PageProps<"/admin/instructors">) {
  const params = await searchParams;
  const show = FILTERS.some((f) => f.value === params.show) ? (params.show as VisibilityFilter) : "all";
  const q = parseSearch(params.q);
  const page = parsePage(params.page);
  const archivedView = show === "archived";

  const result = await listInstructorsForAdmin({ show, q, page });
  // 전화번호가 없는 강사는 일자리에 지원할 수 없어서 목록에 표시한다
  const withPhone = await listInstructorIdsWithPhone(result.rows.map((r) => r.id));
  const query = { show: show === "all" ? null : show, q, page: page > 1 ? String(page) : null };
  const back = hrefWith(BASE, query, { page: query.page });
  const missingId = isUuid(params.mid) ? params.mid : null;

  return (
    <main className="mx-auto flex w-full max-w-screen-lg flex-col gap-5 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">강사 프로필</h1>
        <ButtonLink href="/admin/instructors/new">+ 새 강사</ButtonLink>
      </div>

      {typeof params.saved === "string" && <Notice>‘{params.saved}’ 프로필을 저장했어요.</Notice>}
      {params.archived === "1" && <Notice>프로필을 보관함에 넣었어요. ‘보관함’에서 다시 꺼낼 수 있어요.</Notice>}
      {params.deleted === "1" && <Notice>프로필을 영구 삭제했어요.</Notice>}
      {missingId && typeof params.missing === "string" && (
        <Notice tone="warning">
          ‘{typeof params.mname === "string" ? params.mname : "이 강사"}’ 님을 공개하려면 {params.missing}을(를) 채워야 해요.{" "}
          <Link href={`/admin/instructors/${missingId}`} className="font-bold underline">
            채우러 가기
          </Link>
        </Notice>
      )}

      <SearchBox basePath={BASE} q={q} placeholder="닉네임, 한 줄 소개로 찾기" keep={{ show: query.show }} />
      <FilterChips
        label="공개 여부로 걸러 보기"
        chips={FILTERS.map((f) => ({
          label: f.label,
          active: show === f.value,
          href: hrefWith(BASE, query, { show: f.value === "all" ? null : f.value }),
        }))}
      />
      {archivedView && (
        <p className="text-sm text-ink-muted">보관한 강사는 사이트와 강사 고르기 목록에서 빠져요. 꺼내면 비공개로 돌아와요.</p>
      )}

      {result.rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <p className="font-bold">
            {archivedView ? "보관함이 비어 있어요." : show === "all" && !q ? "아직 등록된 강사가 없어요." : "해당하는 강사가 없어요."}
          </p>
          {show === "all" && !q && <p className="mt-1 text-sm text-ink-muted">‘+ 새 강사’를 눌러 첫 프로필을 만들어 보세요.</p>}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {result.rows.map((instructor) => {
            const src = photoUrl(instructor.photo_path);
            return (
              <li key={instructor.id} className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
                <Link href={`/admin/instructors/${instructor.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-canvas">
                    {src ? (
                      <Image src={src} alt="" fill sizes="64px" className="object-cover" />
                    ) : (
                      <CountryArt country={instructor.nationality} name={instructor.nickname} />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col gap-1">
                    <p className="flex items-center gap-2">
                      <span className="truncate text-lg font-bold">{instructor.nickname}</span>
                      <span className="shrink-0 text-sm text-ink-muted">{labelOf(COUNTRIES, instructor.nationality)}</span>
                      {withPhone && !withPhone.has(instructor.id) && (
                        <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-xs font-bold text-accent" title="전화번호를 넣어야 일자리에 지원할 수 있어요">
                          번호 없음
                        </span>
                      )}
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

                {archivedView ? (
                  <form action={restoreInstructor} className="shrink-0">
                    <input type="hidden" name="id" value={instructor.id} />
                    <button type="submit" className="rounded-full bg-canvas px-3 py-1.5 text-sm font-bold text-ink hover:underline">
                      꺼내기
                    </button>
                  </form>
                ) : (
                  <form action={setInstructorVisibility} className="shrink-0">
                    <input type="hidden" name="id" value={instructor.id} />
                    <input type="hidden" name="is_public" value={String(!instructor.is_public)} />
                    <input type="hidden" name="back" value={back} />
                    <button
                      type="submit"
                      title={instructor.is_public ? "눌러서 비공개로 바꾸기" : "눌러서 공개로 바꾸기"}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-sm font-bold",
                        instructor.is_public ? "bg-brand-soft text-brand-strong" : "bg-canvas text-ink-muted",
                      )}
                    >
                      {instructor.is_public ? "공개 중" : "비공개"}
                    </button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <Pagination basePath={BASE} page={result.page} pageCount={result.pageCount} total={result.total} query={query} />
    </main>
  );
}
