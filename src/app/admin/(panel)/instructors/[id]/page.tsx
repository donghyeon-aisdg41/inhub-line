// 강사 프로필 수정: '프로필' 탭과 '활동 사진·후기' 탭으로 나눠 보여 준다
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { archiveInstructor, deleteInstructor, restoreInstructor } from "../actions";
import InstructorForm from "../InstructorForm";
import ActivityList from "./activities/ActivityList";
import { ConfirmForm } from "@/components/admin/ConfirmForm";
import { Notice } from "@/components/ui/Notice";
import { cn } from "@/lib/cn";
import { getInstructorForAdmin, getInstructorPhoneForAdmin } from "@/lib/data/instructors";
import { formatDateTime } from "@/lib/dates";

export const metadata: Metadata = { title: "강사 프로필 수정" };

export default async function EditInstructorPage({ params, searchParams }: PageProps<"/admin/instructors/[id]">) {
  const { id } = await params;
  const { missing, activity, tab, saved, restored, phoneError } = await searchParams;
  const [instructor, phone] = await Promise.all([getInstructorForAdmin(id), getInstructorPhoneForAdmin(id)]);
  if (!instructor) notFound();

  const activitiesTab = tab === "activities";
  const archived = !!instructor.archived_at;
  const tabClass = (active: boolean) =>
    cn(
      "-mb-px border-b-3 px-4 py-3 text-base whitespace-nowrap",
      active ? "border-brand font-bold text-brand" : "border-transparent font-medium text-ink-muted hover:text-ink",
    );

  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <Link href="/admin/instructors" className="text-sm text-ink-muted hover:underline">
          ← 강사 프로필 목록
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold">{instructor.nickname}</h1>
          {instructor.is_public && (
            <a
              href={`/instructors/${instructor.id}`}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-bold text-brand hover:underline"
            >
              사이트에서 보기 ↗
            </a>
          )}
        </div>
        <p className="text-sm text-ink-muted">
          {archived ? "보관함에 있어요 · " : instructor.is_public ? "공개 중 · " : "비공개 · "}마지막 수정{" "}
          {formatDateTime(instructor.updated_at)}
        </p>
      </div>

      {saved === "1" && <Notice>저장했어요.</Notice>}
      {phoneError === "1" && (
        <Notice tone="warning">전화번호는 저장하지 못했어요. DB 설정(supabase/instructor-phone.sql)을 실행했는지 확인해 주세요.</Notice>
      )}
      {restored === "1" && <Notice>보관함에서 꺼냈어요. 지금은 비공개예요.</Notice>}
      {archived && (
        <Notice tone="warning">
          <span className="flex flex-wrap items-center justify-between gap-2">
            보관함에 있는 프로필이에요. 사이트와 강사 고르기 목록에 보이지 않아요.
            <form action={restoreInstructor}>
              <input type="hidden" name="id" value={instructor.id} />
              <button type="submit" className="rounded-lg bg-surface px-3 py-1 text-sm font-bold text-ink hover:underline">
                꺼내기
              </button>
            </form>
          </span>
        </Notice>
      )}
      {typeof missing === "string" && <Notice tone="warning">공개하려면 {missing}을(를) 채워 주세요.</Notice>}

      <nav className="flex border-b border-line" aria-label="강사 정보 나눠 보기">
        <Link href={`/admin/instructors/${instructor.id}`} aria-current={!activitiesTab ? "page" : undefined} className={tabClass(!activitiesTab)}>
          프로필
        </Link>
        <Link
          href={`/admin/instructors/${instructor.id}?tab=activities`}
          aria-current={activitiesTab ? "page" : undefined}
          className={tabClass(activitiesTab)}
        >
          활동 사진 · 후기
        </Link>
      </nav>

      {activitiesTab ? (
        <ActivityList instructorId={instructor.id} notice={typeof activity === "string" ? activity : undefined} />
      ) : (
        <>
          <InstructorForm instructor={instructor} phone={phone} />

          <div className="mt-6 border-t border-line pt-6">
            {archived ? (
              <ConfirmForm
                action={deleteInstructor}
                fields={{ id: instructor.id }}
                message={`‘${instructor.nickname}’ 프로필을 영구 삭제할까요?\n사진과 활동 기록도 함께 지워지고, 되돌릴 수 없어요.`}
              >
                영구 삭제하기
              </ConfirmForm>
            ) : (
              <ConfirmForm
                action={archiveInstructor}
                fields={{ id: instructor.id }}
                message={`‘${instructor.nickname}’ 프로필을 보관함에 넣을까요?\n사이트에서 숨겨지고, 나중에 보관함에서 다시 꺼낼 수 있어요.`}
                className="text-sm font-medium text-ink-muted hover:text-danger hover:underline"
              >
                이 프로필 보관하기 (삭제 대신)
              </ConfirmForm>
            )}
          </div>
        </>
      )}
    </main>
  );
}
