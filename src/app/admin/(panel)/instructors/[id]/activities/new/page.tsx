import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ActivityForm from "../ActivityForm";
import { getInstructorForAdmin } from "@/lib/data/instructors";

export const metadata: Metadata = { title: "활동 추가" };

export default async function NewActivityPage({ params }: PageProps<"/admin/instructors/[id]/activities/new">) {
  const { id } = await params;
  const instructor = await getInstructorForAdmin(id);
  if (!instructor) notFound();

  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <Link href={`/admin/instructors/${id}?tab=activities`} className="text-sm text-ink-muted hover:underline">
          ← {instructor.nickname} 프로필
        </Link>
        <h1 className="text-2xl font-bold">활동 추가</h1>
        <p className="text-sm text-ink-muted">{instructor.nickname} 강사가 다녀온 수업의 사진과 후기를 올려요.</p>
      </div>
      <ActivityForm instructorId={id} />
    </main>
  );
}
