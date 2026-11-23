// 강의 요청 목록: 기관명·담당자·연락처·요청일을 바로 보여주고, 상태별로 걸러 본다
import type { Metadata } from "next";
import Link from "next/link";
import { setRequestStatus } from "./actions";
import { PhoneLinks } from "@/components/admin/PhoneLinks";
import { StatusFilter } from "@/components/admin/StatusFilter";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { COUNTRIES, REGIONS, labelOf } from "@/lib/constants/options";
import { countRequestsByStatus, listRequestsForAdmin, parseStatus } from "@/lib/data/requests";
import { formatDate, formatDateTime } from "@/lib/dates";

export const metadata: Metadata = { title: "강의 요청" };

export default async function AdminRequestsPage({ searchParams }: PageProps<"/admin/requests">) {
  const params = await searchParams;
  const status = parseStatus(params.status);
  const [requests, counts] = await Promise.all([listRequestsForAdmin(status), countRequestsByStatus()]);
  const back = status ? `/admin/requests?status=${status}` : "/admin/requests";

  return (
    <main className="mx-auto flex w-full max-w-screen-lg flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <h1 className="text-2xl font-bold">강의 요청</h1>

      {params.deleted === "1" && <Notice>요청을 삭제했어요.</Notice>}

      <StatusFilter basePath="/admin/requests" current={status} counts={counts} />

      {requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <p className="font-bold">{status ? "해당하는 요청이 없어요." : "아직 들어온 강의 요청이 없어요."}</p>
          {!status && (
            <p className="mt-1 text-sm text-ink-muted">기관이 강사를 찾아 요청을 보내면 여기에 보여요.</p>
          )}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {requests.map((r) => {
            const when = r.schedule_flexible
              ? "일정 협의"
              : [r.preferred_date && formatDate(r.preferred_date), r.preferred_time].filter(Boolean).join(" ");
            const summary = [
              r.country && labelOf(COUNTRIES, r.country),
              r.region && labelOf(REGIONS, r.region),
              when,
            ].filter(Boolean);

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
                  {r.status === "received" && (
                    <form action={setRequestStatus}>
                      <input type="hidden" name="id" value={r.id} />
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

                <Link
                  href={`/admin/requests/${r.id}?from=${encodeURIComponent(back)}`}
                  className="flex flex-col gap-1 hover:underline"
                >
                  <span className="text-lg font-bold">{r.org_name}</span>
                  <span className="text-sm text-ink-muted">
                    담당 {r.contact_name}
                    {r.instructor && <> · 희망 강사 {r.instructor.nickname}</>}
                  </span>
                  {summary.length > 0 && <span className="text-sm text-ink-muted">{summary.join(" · ")}</span>}
                </Link>

                <PhoneLinks phone={r.contact_phone} />

                {r.admin_memo && (
                  <p className="line-clamp-2 rounded-lg bg-canvas px-3 py-2 text-sm text-ink-muted">메모: {r.admin_memo}</p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
