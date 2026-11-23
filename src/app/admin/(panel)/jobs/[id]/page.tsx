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
  const { cannotDelete, saved } = await searchParams;
  const job = await getJobForAdmin(id);
  if (!job) notFound();

  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <Link href="/admin/jobs" className="text-sm text-ink-muted hover:underline">
          ← 공고 목록
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold">{job.title}</h1>
          {job.is_public && (
            <a href={`/jobs/${job.id}`} target="_blank" rel="noreferrer" className="text-sm font-bold text-brand hover:underline">
              사이트에서 보기 ↗
            </a>
          )}
        </div>
        <p className="text-sm text-ink-muted">
          올린 날 {formatDateTime(job.created_at)} ·{" "}
          <Link href={`/admin/applications?job=${job.id}`} className="font-bold text-ink hover:underline">
            지원자 {job.applicationCount}명 보기
          </Link>
          {job.request && (
            <>
              {" · "}
              <Link href={`/admin/requests/${job.request.id}`} className="font-bold text-ink hover:underline">
                기관 요청: {job.request.org_name}
              </Link>
            </>
          )}
        </p>
      </div>

      {saved === "1" && <Notice>저장했어요.</Notice>}
      {cannotDelete === "1" && (
        <Notice tone="warning">
          지원자가 있는 공고는 삭제할 수 없어요. 지원 기록이 함께 지워지기 때문이에요. 대신 공고 상태를 ‘마감’이나 ‘작성 중’으로
          바꿔 주세요.
        </Notice>
      )}

      <JobForm job={job} requestLabel={job.request?.org_name} />

      <div className="mt-6 border-t border-line pt-6">
        <DeleteJobButton id={job.id} title={job.title} applicationCount={job.applicationCount} />
      </div>
    </main>
  );
}
