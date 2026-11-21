import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JobForm from "../JobForm";
import DeleteJobButton from "./DeleteJobButton";
import { Notice } from "@/components/ui/Notice";
import { getJobForAdmin } from "@/lib/data/jobs";
import { formatDateTime } from "@/lib/dates";

export const metadata: Metadata = { title: "공고 수정" };

export default async function EditJobPage({ params, searchParams }: PageProps<"/admin/jobs/[id]">) {
  const { id } = await params;
  const { cannotDelete } = await searchParams;
  const job = await getJobForAdmin(id);
  if (!job) notFound();

  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <Link href="/admin/jobs" className="text-sm text-ink-muted hover:underline">
          ← 공고 목록
        </Link>
        <h1 className="text-2xl font-bold">{job.title}</h1>
        <p className="text-sm text-ink-muted">
          올린 날 {formatDateTime(job.created_at)} ·{" "}
          <Link href={`/admin/applications?job=${job.id}`} className="font-bold text-ink hover:underline">
            지원자 {job.applicationCount}명 보기
          </Link>
        </p>
      </div>

      {cannotDelete === "1" && (
        <Notice tone="warning">
          지원자가 있는 공고는 삭제할 수 없어요. 지원 기록이 함께 지워지기 때문이에요. 대신 ‘모집 마감’이나 ‘게시판에 보이기’
          해제를 써 주세요.
        </Notice>
      )}

      <JobForm job={job} />

      <div className="mt-6 border-t border-line pt-6">
        <DeleteJobButton id={job.id} title={job.title} applicationCount={job.applicationCount} />
      </div>
    </main>
  );
}
