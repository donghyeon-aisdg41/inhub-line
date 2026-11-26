import type { Metadata } from "next";
import Link from "next/link";
import InstructorForm from "../InstructorForm";
import { requireAdmin } from "@/lib/auth";
import { getApplicationForAdmin } from "@/lib/data/applications";

export const metadata: Metadata = { title: "새 강사 프로필" };

/** ?application=지원id 로 오면 그 지원자의 이름·국적을 채우고, 저장하면 그 지원과 연결한다 */
export default async function NewInstructorPage({ searchParams }: PageProps<"/admin/instructors/new">) {
  await requireAdmin();
  const { application } = await searchParams;
  const app = typeof application === "string" ? await getApplicationForAdmin(application) : null;

  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <Link href={app ? `/admin/applications/${app.id}` : "/admin/instructors"} className="text-sm text-ink-muted hover:underline">
          {app ? `← ${app.applicant_name} 님 지원으로` : "← 강사 프로필 목록"}
        </Link>
        <h1 className="text-2xl font-bold">새 강사 프로필</h1>
        <p className="text-sm text-ink-muted">
          {app
            ? `${app.applicant_name} 님의 지원 정보로 시작했어요. 저장하면 이 지원과 바로 연결돼요.`
            : "처음에는 비공개로 저장하고, 내용을 확인한 뒤 공개해도 돼요."}
        </p>
      </div>
      <InstructorForm
        prefill={app ? { nickname: app.applicant_name, nationality: app.nationality, phone: app.applicant_phone } : undefined}
        applicationId={app?.id}
      />
    </main>
  );
}
