import type { Metadata } from "next";
import Link from "next/link";
import InstructorForm from "../InstructorForm";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "새 강사 프로필" };

export default async function NewInstructorPage() {
  await requireAdmin();
  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-6 px-4 py-8 md:mx-0 md:px-0 md:py-2">
      <div className="flex flex-col gap-1">
        <Link href="/admin/instructors" className="text-sm text-ink-muted hover:underline">
          ← 강사 프로필 목록
        </Link>
        <h1 className="text-2xl font-bold">새 강사 프로필</h1>
        <p className="text-sm text-ink-muted">처음에는 비공개로 저장하고, 내용을 확인한 뒤 공개해도 돼요.</p>
      </div>
      <InstructorForm />
    </main>
  );
}
