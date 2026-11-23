// 강사 지원 목록: 이름·연락처·지원일을 바로 보여주고, 상태별·공고별로 걸러 보고, 검색한다
import type { Metadata } from "next";
import Link from "next/link";
import { setApplicationStatus } from "./actions";
import { hrefWith } from "@/components/admin/FilterChips";
import { Pagination } from "@/components/admin/Pagination";
import { PhoneLinks } from "@/components/admin/PhoneLinks";
import { QuickStatus } from "@/components/admin/QuickStatus";
import { SearchBox } from "@/components/admin/SearchBox";
import { StatusFilter } from "@/components/admin/StatusFilter";
import { UndoStatusNotice } from "@/components/admin/UndoStatusNotice";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { COUNTRIES, labelOf } from "@/lib/constants/options";
import { parsePage, parseSearch } from "@/lib/data/admin-list";
import { countApplicationsByStatus, listApplicationsForAdmin } from "@/lib/data/applications";
import { getJobForAdmin } from "@/lib/data/jobs";
import { formatDateTime } from "@/lib/dates";
import { isUuid, parseStatus } from "@/lib/validation";

export const metadata: Metadata = { title: "강사 지원" };

const BASE = "/admin/applications";

export default async function AdminApplicationsPage({ searchParams }: PageProps<"/admin/applications">) {
  const params = await searchParams;
  const status = parseStatus(params.status);
  const jobId = isUuid(params.job) ? params.job : null;
  const q = parseSearch(params.q);
  const page = parsePage(params.page);

  const [result, counts, job] = await Promise.all([
    listApplicationsForAdmin({ status, jobId, q, page }),
    countApplicationsByStatus(jobId),
    jobId ? getJobForAdmin(jobId) : Promise.resolve(null),
  ]);

  const query = { job: jobId, status, q, page: page > 1 ? String(page) : null };
  const back = hrefWith(BASE, query, { page: query.page });

  return (
    <main className="mx-auto flex w-full max-w-screen-lg flex-col gap-5 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">강사 지원</h1>
        <p className="text-sm text-ink-muted">이주민 강사가 일자리 게시판의 공고를 보고 보낸 지원이에요.</p>
        {job && (
          <p className="text-sm text-ink-muted">
            ‘{job.title}’ 공고의 지원자만 보고 있어요.{" "}
            <Link href={hrefWith(BASE, query, { job: null })} className="font-bold text-ink hover:underline">
              모든 공고 보기
            </Link>
          </p>
        )}
      </div>

      {params.deleted === "1" && <Notice>지원 기록을 삭제했어요.</Notice>}
      <UndoStatusNotice action={setApplicationStatus} changedId={params.changed} from={params.from} to={params.to} back={back} />

      <SearchBox basePath={BASE} q={q} placeholder="이름, 전화번호로 찾기" keep={{ job: jobId, status }} />
      <StatusFilter basePath={BASE} current={status} counts={counts} extraQuery={{ job: jobId, q }} />

      {result.rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <p className="font-bold">{status || jobId || q ? "해당하는 지원자가 없어요." : "아직 들어온 지원이 없어요."}</p>
          {!status && !jobId && !q && (
            <p className="mt-1 text-sm text-ink-muted">강사가 일자리 게시판에서 공고에 지원하면 여기에 보여요.</p>
          )}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {result.rows.map((a) => (
            <li key={a.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusBadge status={a.status} />
                  <span className="text-sm text-ink-muted">{formatDateTime(a.created_at)}</span>
                </div>
                <QuickStatus action={setApplicationStatus} id={a.id} status={a.status} back={back} label={`${a.applicant_name} 상태`} />
              </div>

              <Link href={`/admin/applications/${a.id}`} className="flex flex-col gap-1 hover:underline">
                <span className="text-lg font-bold">
                  {a.applicant_name}
                  {a.nationality && <span className="ml-2 text-sm font-medium text-ink-muted">{labelOf(COUNTRIES, a.nationality)}</span>}
                </span>
                <span className="text-sm text-ink-muted">
                  {a.job ? `지원 공고: ${a.job.title}` : "삭제된 공고"}
                  {a.instructor && <> · 연결된 프로필 {a.instructor.nickname}</>}
                </span>
              </Link>

              <PhoneLinks phone={a.applicant_phone} />

              {a.message && <p className="line-clamp-2 text-sm">“{a.message}”</p>}
            </li>
          ))}
        </ul>
      )}

      <Pagination basePath={BASE} page={result.page} pageCount={result.pageCount} total={result.total} query={query} />
    </main>
  );
}
