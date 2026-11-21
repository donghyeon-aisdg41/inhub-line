// 지원자 목록: 이름·연락처·지원일을 바로 보여주고, 상태별·공고별로 걸러 본다
import type { Metadata } from "next";
import Link from "next/link";
import { setApplicationStatus } from "./actions";
import { PhoneLinks } from "@/components/admin/PhoneLinks";
import { StatusFilter } from "@/components/admin/StatusFilter";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { COUNTRIES, labelOf } from "@/lib/constants/options";
import { countApplicationsByStatus, listApplicationsForAdmin } from "@/lib/data/applications";
import { isUuid } from "@/lib/data/instructors";
import { getJobForAdmin } from "@/lib/data/jobs";
import { parseStatus } from "@/lib/data/requests";
import { formatDateTime } from "@/lib/dates";

export const metadata: Metadata = { title: "지원자" };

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
    <main className="mx-auto flex w-full max-w-screen-lg flex-col gap-6 px-4 py-8 md:mx-0 md:px-0 md:py-2">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">지원자</h1>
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
        <ul className="flex flex-col gap-3">
          {applications.map((a) => (
            <li key={a.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusBadge status={a.status} />
                  <span className="text-sm text-ink-muted">{formatDateTime(a.created_at)}</span>
                </div>
                {a.status === "received" && (
                  <form action={setApplicationStatus}>
                    <input type="hidden" name="id" value={a.id} />
                    <input type="hidden" name="status" value="contacted" />
                    <input type="hidden" name="back" value={back} />
                    <button
                      type="submit"
                      className="rounded-lg border border-line px-3 py-1.5 text-sm font-bold text-ink-muted hover:bg-canvas hover:text-ink"
                    >
                      연락 완료로 바꾸기
                    </button>
                  </form>
                )}
              </div>

              <Link href={`/admin/applications/${a.id}`} className="flex flex-col gap-1 hover:underline">
                <span className="text-lg font-bold">
                  {a.applicant_name}
                  {a.nationality && (
                    <span className="ml-2 text-sm font-medium text-ink-muted">{labelOf(COUNTRIES, a.nationality)}</span>
                  )}
                </span>
                <span className="text-sm text-ink-muted">
                  {a.job ? `지원 공고: ${a.job.title}` : "삭제된 공고"}
                  {a.instructor && <> · 연결된 프로필 {a.instructor.nickname}</>}
                </span>
              </Link>

              <PhoneLinks phone={a.applicant_phone} />

              {a.message && <p className="line-clamp-2 text-sm">“{a.message}”</p>}
              {a.admin_memo && (
                <p className="line-clamp-2 rounded-lg bg-canvas px-3 py-2 text-sm text-ink-muted">메모: {a.admin_memo}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
