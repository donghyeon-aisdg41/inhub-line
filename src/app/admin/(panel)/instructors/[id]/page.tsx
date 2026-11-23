import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TabLink from "../../TabLink";
import InstructorForm from "../InstructorForm";
import DeleteInstructorButton from "./DeleteInstructorButton";
import ActivityList from "./activities/ActivityList";
import { getInstructorForAdmin } from "@/lib/data/instructors";

export const metadata: Metadata = { title: "강사 프로필 수정" };

export default async function EditInstructorPage({ params, searchParams }: PageProps<"/admin/instructors/[id]">) {
  const { id } = await params;
  const { missing, activity, tab } = await searchParams;
  const instructor = await getInstructorForAdmin(id);
  if (!instructor) notFound();
  const showActivities = tab === "activities" || typeof activity === "string";

  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <Link href="/admin/instructors" className="text-sm text-ink-muted hover:underline">
          ← 강사 프로필 목록
        </Link>
        <h1 className="text-2xl font-bold">{instructor.nickname}</h1>
        <p className="text-sm text-ink-muted">
          마지막 수정 {new Date(instructor.updated_at).toLocaleString("ko-KR", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "Asia/Seoul",
          })}
        </p>
      </div>

      {typeof missing === "string" && (
        <p className="rounded-xl bg-accent-soft px-4 py-3 text-sm font-medium text-accent" role="alert">
          공개하려면 {missing}을(를) 채워 주세요.
        </p>
      )}

      {/* 긴 프로필 폼 아래에 숨어 있던 수업 현장 사진·후기를 탭으로 바로 찾게 한다 */}
      <nav className="flex border-b border-line" aria-label="강사 화면 나누기">
        <TabLink href={`/admin/instructors/${instructor.id}`} active={!showActivities}>
          기본 정보
        </TabLink>
        <TabLink href={`/admin/instructors/${instructor.id}?tab=activities`} active={showActivities}>
          수업 현장 사진·후기
        </TabLink>
      </nav>

      {showActivities ? (
        <ActivityList instructorId={instructor.id} notice={typeof activity === "string" ? activity : undefined} />
      ) : (
        <>
          <InstructorForm instructor={instructor} />

          <div className="mt-6 border-t border-line pt-6">
            <DeleteInstructorButton id={instructor.id} nickname={instructor.nickname} />
          </div>
        </>
      )}
    </main>
  );
}
