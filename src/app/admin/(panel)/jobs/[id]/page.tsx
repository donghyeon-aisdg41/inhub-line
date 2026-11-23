// 공고 상세: 위쪽 탭으로 [지원자] / [공고 내용 수정]을 오간다. 처음에는 지원자 탭을 보여 준다.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JobForm from "../JobForm";
import DeleteJobButton from "./DeleteJobButton";
import ApplicationCards from "../../applications/ApplicationCards";
import { StatusFilter } from "@/components/admin/StatusFilter";
import { Notice } from "@/components/ui/Notice";
import { cn } from "@/lib/cn";
import { countApplicationsByStatus, listApplicationsForAdmin } from "@/lib/data/applications";
import { getJobForAdmin } from "@/lib/data/jobs";
import { parseStatus } from "@/lib/data/requests";
import { formatDateTime } from "@/lib/dates";

export const metadata: Metadata = { title: "공고" };

export default async function EditJobPage({ params, searchParams }: PageProps<"/admin/jobs/[id]">) {
  const { id } = await params;
  const query = await searchParams;
  const job = await getJobForAdmin(id);
  if (!job) notFound();

  // 지원자 삭제 안내·삭제 불가 안내는 해당 탭에서 보여 준다
  const tab = query.tab === "edit" || query.cannotDelete === "1" ? "edit" : "applicants";
  const status = parseStatus(query.status);
  const base = `/admin/jobs/${job.id}`;

  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <Link href="/admin/jobs" className="text-sm text-ink-muted hover:underline">
          ← 공고 목록
        </Link>
        <h1 className="text-2xl font-bold">{job.title}</h1>
        <p className="text-sm text-ink-muted">올린 날 {formatDateTime(job.created_at)}</p>
      </div>

      <nav className="flex border-b border-line" aria-label="공고 화면 나누기">
        <TabLink href={base} active={tab === "applicants"}>
          지원자 {job.applicationCount}명
        </TabLink>
        <TabLink href={`${base}?tab=edit`} active={tab === "edit"}>
          공고 내용 수정
        </TabLink>
      </nav>

      {tab === "applicants" ? (
        <Applicants jobId={job.id} status={status} base={base} />
      ) : (
        <>
          {query.cannotDelete === "1" && (
            <Notice tone="warning">
              지원자가 있는 공고는 삭제할 수 없어요. 지원 기록이 함께 지워지기 때문이에요. 대신 ‘모집 마감’이나
              ‘게시판에 보이기’ 해제를 써 주세요.
            </Notice>
          )}

          <JobForm job={job} />

          <div className="mt-6 border-t border-line pt-6">
            <DeleteJobButton id={job.id} title={job.title} applicationCount={job.applicationCount} />
          </div>
        </>
      )}
    </main>
  );
}

async function Applicants({
  jobId,
  status,
  base,
}: {
  jobId: string;
  status: ReturnType<typeof parseStatus>;
  base: string;
}) {
  const [applications, counts] = await Promise.all([
    listApplicationsForAdmin({ status, jobId }),
    countApplicationsByStatus(jobId),
  ]);
  const back = status ? `${base}?status=${status}` : base;

  return (
    <section className="flex flex-col gap-4">
      <StatusFilter basePath={base} current={status} counts={counts} />
      {applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <p className="font-bold">{status ? "해당하는 지원자가 없어요." : "아직 이 공고에 지원한 사람이 없어요."}</p>
          {!status && <p className="mt-1 text-sm text-ink-muted">강사가 일자리 게시판에서 지원하면 여기에 보여요.</p>}
        </div>
      ) : (
        <ApplicationCards applications={applications} back={back} showJob={false} />
      )}
    </section>
  );
}

function TabLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "-mb-px border-b-3 px-4 py-3 text-base font-bold",
        active ? "border-brand text-brand" : "border-transparent text-ink-muted hover:text-ink",
      )}
    >
      {children}
    </Link>
  );
}
