// 관리자 첫 화면 '오늘 할 일': 아직 연락하지 않은(접수) 강의 요청과 지원을 한 목록에 모아,
// 들어가지 않고 바로 전화·문자하고 '연락했어요'로 처리한다. 아래에는 등록된 데이터 수를 작게 보여 준다.
import type { Metadata } from "next";
import Link from "next/link";
import TodoList, { type Todo } from "./TodoList";
import { requireAdmin } from "@/lib/auth";
import { CLASS_FORMATS, COUNTRIES, FIELDS, REGIONS, labelOf } from "@/lib/constants/options";
import { listApplicationsForAdmin } from "@/lib/data/applications";
import { listRequestsForAdmin } from "@/lib/data/requests";
import { formatDate } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "오늘 할 일" };

export default async function AdminTodayPage({ searchParams }: PageProps<"/admin">) {
  const admin = await requireAdmin();
  const { done } = await searchParams;
  const supabase = await createClient();

  const count = async (table: "instructor_profiles" | "job_posts", filters: Record<string, boolean>) => {
    let query = supabase.from(table).select("id", { count: "exact", head: true });
    for (const [column, value] of Object.entries(filters)) query = query.eq(column, value);
    const { count, error } = await query;
    return error ? null : (count ?? 0);
  };

  const [requests, applications, instructors, publicInstructors, openJobs] = await Promise.all([
    listRequestsForAdmin("received"),
    listApplicationsForAdmin({ status: "received", jobId: null }),
    count("instructor_profiles", {}),
    count("instructor_profiles", { is_public: true }),
    // 공고 목록의 '모집 중'과 같은 기준: 마감하지 않았고 숨기지 않은 공고
    count("job_posts", { is_closed: false, is_public: true }),
  ]);

  const todos: Todo[] = [
    ...requests.map((r): Todo => {
      const when = r.schedule_flexible
        ? "일정 협의"
        : [r.preferred_date && formatDate(r.preferred_date), r.preferred_time].filter(Boolean).join(" ");
      const lesson = [
        r.country && labelOf(COUNTRIES, r.country),
        r.fields.length > 0 && r.fields.map((f) => labelOf(FIELDS, f)).join("·"),
        r.class_format && labelOf(CLASS_FORMATS, r.class_format),
      ].filter(Boolean);
      return {
        kind: "request",
        id: r.id,
        createdAt: r.created_at,
        title: r.org_name,
        lines: [
          [`담당 ${r.contact_name}`, r.instructor && `희망 강사 ${r.instructor.nickname}`].filter(Boolean).join(" · "),
          [r.region && labelOf(REGIONS, r.region), when].filter(Boolean).join(" · "),
          lesson.join(" · "),
        ].filter(Boolean),
        message: r.message,
        phone: r.contact_phone,
        href: `/admin/requests/${r.id}`,
      };
    }),
    ...applications.map(
      (a): Todo => ({
        kind: "application",
        id: a.id,
        createdAt: a.created_at,
        title: a.applicant_name,
        lines: [
          a.job ? `지원 공고: ${a.job.title}` : "지원 공고: (삭제된 공고)",
          a.nationality ? `국적 ${labelOf(COUNTRIES, a.nationality)}` : "",
        ].filter(Boolean),
        message: a.message,
        phone: a.applicant_phone,
        href: `/admin/applications/${a.id}`,
      }),
    ),
  ]
    // 오래 기다린 것부터
    .sort((x, y) => x.createdAt.localeCompare(y.createdAt));

  const show = (n: number | null) => (n === null ? "–" : n);
  const now = requestTime(); // 요청마다 새로 그리는 화면이라 지금 시각을 써도 된다 (requireAdmin 이 connection() 을 부름)

  return (
    <main className="mx-auto flex w-full max-w-screen-lg flex-col gap-8 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">오늘 할 일</h1>
        <p className="text-sm text-ink-muted">
          {admin.email && <>{admin.email} 님, </>}
          {todos.length > 0
            ? `아직 연락하지 않은 곳이 ${todos.length}곳 있어요. 먼저 들어온 순서예요.`
            : "지금은 연락할 곳이 없어요."}
        </p>
      </div>

      {typeof done === "string" && done && (
        <p className="rounded-xl bg-brand-soft px-4 py-3 text-sm font-medium text-brand-strong" role="status">
          ‘{done}’을(를) 연락 완료로 바꿨어요. 결과는 자세히 보기에서 이어서 적을 수 있어요.
        </p>
      )}

      <TodoList todos={todos} now={now} />

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-bold text-ink-muted">사이트에 올라간 것</h2>
        <div className="grid grid-cols-2 gap-3">
          <SmallStat
            href="/admin/instructors"
            label="강사 프로필"
            value={show(instructors)}
            sub={publicInstructors === null ? undefined : `공개 ${publicInstructors}명`}
          />
          <SmallStat href="/admin/jobs?show=open" label="모집 중인 공고" value={show(openJobs)} />
        </div>
      </section>
    </main>
  );
}

function SmallStat({ href, label, value, sub }: { href: string; label: string; value: number | string; sub?: string }) {
  return (
    <Link href={href} className="rounded-xl border border-line bg-surface px-4 py-3 hover:border-brand">
      <p className="text-sm text-ink-muted">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
      {sub && <p className="text-xs text-ink-muted">{sub}</p>}
    </Link>
  );
}

function requestTime() {
  return Date.now();
}
