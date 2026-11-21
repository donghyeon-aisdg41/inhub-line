// 강사 프로필 수정 화면 아래쪽: 이 강사의 활동 사진·후기 목록 + 활동 추가 버튼
import Image from "next/image";
import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { listActivitiesForAdmin } from "@/lib/data/activities";
import { formatDate } from "@/lib/dates";
import { photoUrl } from "@/lib/photos";

const NOTICES: Record<string, string> = {
  saved: "활동을 저장했어요.",
  deleted: "활동을 삭제했어요.",
};

export default async function ActivityList({ instructorId, notice }: { instructorId: string; notice?: string }) {
  const activities = await listActivitiesForAdmin(instructorId);

  return (
    <section id="activities" className="flex scroll-mt-20 flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">활동 사진 · 기관 후기</h2>
          <p className="text-sm text-ink-muted">강사 상세 화면과 ‘수업 현장’ 페이지에 보여요.</p>
        </div>
        {activities && (
          <Link href={`/admin/instructors/${instructorId}/activities/new`} className={buttonClass({ size: "md" })}>
            + 활동 추가
          </Link>
        )}
      </div>

      {notice && NOTICES[notice] && (
        <p className="rounded-xl bg-brand-soft px-4 py-3 text-sm font-medium text-ink" role="status">
          {NOTICES[notice]}
        </p>
      )}

      {activities === null ? (
        <Card className="text-sm text-ink-muted">
          아직 DB에 활동 표가 없어요. Supabase SQL Editor에서 <code>supabase/add-instructor-activities.sql</code>을 실행해 주세요.
        </Card>
      ) : activities.length === 0 ? (
        <Card className="text-sm text-ink-muted">아직 올린 활동이 없어요. ‘활동 추가’로 수업 사진을 올려 보세요.</Card>
      ) : (
        <ul className="flex flex-col gap-2">
          {activities.map((a) => (
            <li key={a.id}>
              <Link
                href={`/admin/instructors/${instructorId}/activities/${a.id}`}
                className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 hover:border-brand"
              >
                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-canvas">
                  {a.photo_paths[0] && (
                    <Image src={photoUrl(a.photo_paths[0])!} alt="" fill sizes="64px" className="object-cover" />
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="truncate font-bold">{a.title}</p>
                  <p className="truncate text-sm text-ink-muted">
                    {[a.place, formatDate(a.activity_date), `사진 ${a.photo_paths.length}장`, a.review && "후기 있음"]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <Tag tone={a.is_public ? "brand" : "neutral"} className="shrink-0">
                  {a.is_public ? "공개" : "비공개"}
                </Tag>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
