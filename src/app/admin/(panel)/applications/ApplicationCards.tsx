// 지원자 카드 목록 (공고 상세의 '지원자' 탭과 '모든 지원자' 화면에서 같이 쓴다)
import Link from "next/link";
import { setApplicationStatus } from "./actions";
import { PhoneLinks } from "@/components/admin/PhoneLinks";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { COUNTRIES, labelOf } from "@/lib/constants/options";
import type { ApplicationWithLinks } from "@/lib/data/applications";
import { formatDateTime } from "@/lib/dates";

export default function ApplicationCards({
  applications,
  back,
  showJob = true,
}: {
  applications: ApplicationWithLinks[];
  /** '연락 완료로 바꾸기' 뒤에 돌아올 주소 */
  back: string;
  /** 공고 상세 안에서는 공고 이름을 다시 보여 줄 필요가 없다 */
  showJob?: boolean;
}) {
  return (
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

        <Link
          href={`/admin/applications/${a.id}?from=${encodeURIComponent(back)}`}
          className="flex flex-col gap-1 hover:underline"
        >
          <span className="text-lg font-bold">
            {a.applicant_name}
            {a.nationality && (
              <span className="ml-2 text-sm font-medium text-ink-muted">{labelOf(COUNTRIES, a.nationality)}</span>
            )}
          </span>
          <span className="text-sm text-ink-muted">
            {[
              showJob && (a.job ? `지원 공고: ${a.job.title}` : "삭제된 공고"),
              a.instructor && `연결된 프로필 ${a.instructor.nickname}`,
            ]
              .filter(Boolean)
              .join(" · ")}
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
  );
}
