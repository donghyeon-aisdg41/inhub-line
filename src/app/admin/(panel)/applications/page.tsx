// 지원자 목록: 이름·연락처·지원일을 바로 보여주고, 상태별·공고별로 걸러 본다
import type { Metadata } from "next";
import Link from "next/link";
import ApplicationCards from "./ApplicationCards";
import { StatusFilter } from "@/components/admin/StatusFilter";
import { Notice } from "@/components/ui/Notice";
import { countApplicationsByStatus, listApplicationsForAdmin } from "@/lib/data/applications";
import { isUuid } from "@/lib/data/instructors";
import { getJobForAdmin } from "@/lib/data/jobs";
import { parseStatus } from "@/lib/data/requests";

export const metadata: Metadata = { title: "모든 지원자" };

export default async function AdminApplicationsPage({ searchParams }: PageProps<"/admin/applications">) {
  const params = await searchParams;
  const status = parseStatus(params.status);
  const jobId = typeof params.job === "string" && isUuid(params.job) ? params.job : null;

  const [applications, counts, job] = await Promise.all([
    listApplicationsForAdmin({ status, jobId }),
    countApplicationsByStatus(jobId),
    jobId ? getJobForAdmin(jobId) : Promise.resolve(null),
  ]);

  const query = new URLSearchParams();
  if (jobId) query.set("job", jobId);
  if (status) query.set("status", status);
  const back = query.toString() ? `/admin/applications?${query}` : "/admin/applications";

  return (
    <main className="mx-auto flex w-full max-w-screen-lg flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <Link href="/admin/jobs" className="text-sm text-ink-muted hover:underline">
          ← 일자리 공고
        </Link>
        <h1 className="text-2xl font-bold">모든 지원자</h1>
        {job && (
          <p className="text-sm text-ink-muted">
            ‘{job.title}’ 공고의 지원자만 보고 있어요.{" "}
            <Link href={status ? `/admin/applications?status=${status}` : "/admin/applications"} className="font-bold text-ink hover:underline">
              모든 공고 보기
            </Link>
          </p>
        )}
      </div>

      {params.deleted === "1" && <Notice>지원 기록을 삭제했어요.</Notice>}

      <StatusFilter
        basePath="/admin/applications"
        current={status}
        counts={counts}
        extraQuery={jobId ? { job: jobId } : undefined}
      />

      {applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <p className="font-bold">{status || jobId ? "해당하는 지원자가 없어요." : "아직 들어온 지원이 없어요."}</p>
          {!status && !jobId && (
            <p className="mt-1 text-sm text-ink-muted">강사가 일자리 게시판에서 공고에 지원하면 여기에 보여요.</p>
          )}
        </div>
      ) : (
        <ApplicationCards applications={applications} back={back} />
      )}
    </main>
  );
}
