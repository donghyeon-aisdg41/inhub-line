// 강사 지원 목록 본문 (검색 · 상태별 걸러 보기 · 상태 바로 바꾸기 + 되돌리기 · 쪽 나누기)
// '모든 지원자' 화면(/admin/applications)과 공고 화면의 '지원자' 탭(/admin/jobs/[id])에서 같이 쓴다.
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
import { formatDateTime } from "@/lib/dates";
import { isUuid, parseStatus } from "@/lib/validation";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function ApplicationsList({
  basePath,
  params,
  fixedJobId,
}: {
  /** 이 목록이 놓인 화면 주소 (걸러 보기·검색·쪽 넘기기 링크의 기준) */
  basePath: string;
  params: SearchParams;
  /** 공고 화면 안에서 쓸 때: 그 공고의 지원자만 (주소에 job= 을 붙이지 않는다) */
  fixedJobId?: string;
}) {
  const BASE = basePath;
  const status = parseStatus(params.status);
  const jobId = fixedJobId ?? (isUuid(params.job) ? params.job : null);
  const q = parseSearch(params.q);
  const page = parsePage(params.page);

  const [result, counts] = await Promise.all([listApplicationsForAdmin({ status, jobId, q, page }), countApplicationsByStatus(jobId)]);

  const keepJob = fixedJobId ? null : jobId;
  const query = { job: keepJob, status, q, page: page > 1 ? String(page) : null };
  const back = hrefWith(BASE, query, { page: query.page });

  return (
    <>
      {params.deleted === "1" && <Notice>지원 기록을 삭제했어요.</Notice>}
      <UndoStatusNotice action={setApplicationStatus} changedId={params.changed} from={params.from} to={params.to} back={back} />

      <SearchBox basePath={BASE} q={q} placeholder="이름, 전화번호로 찾기" keep={{ job: keepJob, status }} />
      <StatusFilter basePath={BASE} current={status} counts={counts} extraQuery={{ job: keepJob, q }} />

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

              <Link href={`/admin/applications/${a.id}?from=${encodeURIComponent(back)}`} className="flex flex-col gap-1 hover:underline">
                <span className="text-lg font-bold">
                  {a.applicant_name}
                  {a.nationality && <span className="ml-2 text-sm font-medium text-ink-muted">{labelOf(COUNTRIES, a.nationality)}</span>}
                </span>
                <span className="text-sm text-ink-muted">
                  {[
                    // 공고 화면 안에서는 공고 이름을 다시 보여 줄 필요가 없다
                    !fixedJobId && (a.job ? `지원 공고: ${a.job.title}` : "삭제된 공고"),
                    a.instructor && `연결된 프로필 ${a.instructor.nickname}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </Link>

              <PhoneLinks phone={a.applicant_phone} />

              {a.message && <p className="line-clamp-2 text-sm">“{a.message}”</p>}
            </li>
          ))}
        </ul>
      )}

      <Pagination basePath={BASE} page={result.page} pageCount={result.pageCount} total={result.total} query={query} />
    </>
  );
}
