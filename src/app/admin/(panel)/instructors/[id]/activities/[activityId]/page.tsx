import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ActivityForm from "../ActivityForm";
import DeleteActivityButton from "./DeleteActivityButton";
import { getActivityForAdmin } from "@/lib/data/activities";
import { getInstructorForAdmin } from "@/lib/data/instructors";

export const metadata: Metadata = { title: "활동 수정" };

export default async function EditActivityPage({ params }: PageProps<"/admin/instructors/[id]/activities/[activityId]">) {
  const { id, activityId } = await params;
  const [instructor, activity] = await Promise.all([getInstructorForAdmin(id), getActivityForAdmin(activityId)]);
  if (!instructor || !activity || activity.instructor_id !== instructor.id) notFound();

  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <Link href={`/admin/instructors/${id}?tab=activities`} className="text-sm text-ink-muted hover:underline">
          ← {instructor.nickname} 프로필
        </Link>
        <h1 className="text-2xl font-bold">활동 수정</h1>
      </div>
      <ActivityForm instructorId={id} activity={activity} />
      <div className="mt-6 border-t border-line pt-6">
        <DeleteActivityButton id={activity.id} instructorId={id} title={activity.title} />
      </div>
    </main>
  );
}
