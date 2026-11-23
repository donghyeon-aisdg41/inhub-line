// 기관 요청 목록: 기관명·담당자·연락처·요청일을 바로 보여주고, 상태별로 걸러 보고, 검색한다
import type { Metadata } from "next";
import Link from "next/link";
import { setRequestStatus } from "./actions";
import { hrefWith } from "@/components/admin/FilterChips";
import { Pagination } from "@/components/admin/Pagination";
import { PhoneLinks } from "@/components/admin/PhoneLinks";
import { QuickStatus } from "@/components/admin/QuickStatus";
import { SearchBox } from "@/components/admin/SearchBox";
import { StatusFilter } from "@/components/admin/StatusFilter";
import { UndoStatusNotice } from "@/components/admin/UndoStatusNotice";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { COUNTRIES, REGIONS, labelOf } from "@/lib/constants/options";
import { parsePage, parseSearch } from "@/lib/data/admin-list";
import { countRequestsByStatus, listRequestsForAdmin } from "@/lib/data/requests";
import { formatDate, formatDateTime } from "@/lib/dates";
import { parseStatus } from "@/lib/validation";

export const metadata: Metadata = { title: "기관 요청" };

const BASE = "/admin/requests";

export default async function AdminRequestsPage({ searchParams }: PageProps<"/admin/requests">) {
  const params = await searchParams;
  const status = parseStatus(params.status);
  const q = parseSearch(params.q);
  const page = parsePage(params.page);
  const [result, counts] = await Promise.all([listRequestsForAdmin({ status, q, page }), countRequestsByStatus()]);
  const query = { status, q, page: page > 1 ? String(page) : null };
  const back = hrefWith(BASE, query, { page: query.page });

  return (
    <main className="mx-auto flex w-full max-w-screen-lg flex-col gap-5 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">기관 요청</h1>
        <p className="text-sm text-ink-muted">기관(학교·도서관 등)이 강사를 찾아 보낸 강의 요청이에요.</p>
      </div>

      {params.deleted === "1" && <Notice>요청을 삭제했어요.</Notice>}
      <UndoStatusNotice action={setRequestStatus} changedId={params.changed} from={params.from} to={params.to} back={back} />

      <SearchBox basePath={BASE} q={q} placeholder="기관명, 담당자, 전화번호로 찾기" keep={{ status }} />
      <StatusFilter basePath={BASE} current={status} counts={counts} extraQuery={{ q }} />

      {result.rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <p className="font-bold">{status || q ? "해당하는 요청이 없어요." : "아직 들어온 강의 요청이 없어요."}</p>
          {!status && !q && <p className="mt-1 text-sm text-ink-muted">기관이 강사를 찾아 요청을 보내면 여기에 보여요.</p>}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {result.rows.map((r) => {
            const when = r.schedule_flexible
              ? "일정 협의"
              : [r.preferred_date && formatDate(r.preferred_date), r.preferred_time].filter(Boolean).join(" ");
            const summary = [r.country && labelOf(COUNTRIES, r.country), r.region && labelOf(REGIONS, r.region), when].filter(
              Boolean,
            );

            return (
              <li key={r.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={r.status} />
                    {/* 강사 상세에서 질문 없이 바로 보낸 요청 (분야·형태·강사료가 비어 있음) */}
                    {r.fields.length === 0 && !r.class_format && !r.budget_range && (
                      <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-accent">바로 요청</span>
                    )}
                    <span className="text-sm text-ink-muted">{formatDateTime(r.created_at)}</span>
                  </div>
                  <QuickStatus action={setRequestStatus} id={r.id} status={r.status} back={back} label={`${r.org_name} 상태`} />
                </div>

                <Link href={`/admin/requests/${r.id}`} className="flex flex-col gap-1 hover:underline">
                  <span className="text-lg font-bold">{r.org_name}</span>
                  <span className="text-sm text-ink-muted">
                    담당 {r.contact_name}
                    {r.instructor && <> · 희망 강사 {r.instructor.nickname}</>}
                    {r.matched && <> · 보낼 강사 {r.matched.nickname}</>}
                  </span>
                  {summary.length > 0 && <span className="text-sm text-ink-muted">{summary.join(" · ")}</span>}
                </Link>

                <PhoneLinks phone={r.contact_phone} />
              </li>
            );
          })}
        </ul>
      )}

      <Pagination basePath={BASE} page={result.page} pageCount={result.pageCount} total={result.total} query={query} />
    </main>
  );
}
