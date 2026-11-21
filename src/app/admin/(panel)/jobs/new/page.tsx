import type { Metadata } from "next";
import Link from "next/link";
import JobForm from "../JobForm";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "새 공고" };

export default async function NewJobPage() {
  await requireAdmin();
  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-6 px-4 py-8 md:mx-0 md:px-0 md:py-2">
      <div className="flex flex-col gap-1">
        <Link href="/admin/jobs" className="text-sm text-ink-muted hover:underline">
          ← 공고 목록
        </Link>
        <h1 className="text-2xl font-bold">새 공고</h1>
        <p className="text-sm text-ink-muted">강사들이 휴대폰으로 많이 봐요. 쉬운 말로 짧게 써 주세요.</p>
      </div>
      <JobForm />
    </main>
  );
}
