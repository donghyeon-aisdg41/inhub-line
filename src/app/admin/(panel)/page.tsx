// 관리자 대시보드: 아직 연락하지 않은(접수) 요청·지원 수와 등록된 데이터 수
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = { title: "대시보드" };

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const supabase = await createClient();

  const count = async (
    table: "lecture_requests" | "applications" | "instructor_profiles" | "job_posts",
    filter?: { column: string; value: string | boolean },
  ) => {
    let query = supabase.from(table).select("id", { count: "exact", head: true });
    if (filter) query = query.eq(filter.column, filter.value);
    const { count, error } = await query;
    return error ? null : (count ?? 0);
  };

  const [newRequests, newApplications, instructors, publicInstructors, openJobs] = await Promise.all([
    count("lecture_requests", { column: "status", value: "received" }),
    count("applications", { column: "status", value: "received" }),
    count("instructor_profiles"),
    count("instructor_profiles", { column: "is_public", value: true }),
    count("job_posts", { column: "is_closed", value: false }),
  ]);

  const show = (n: number | null) => (n === null ? "–" : n);

  return (
    <main className="mx-auto flex w-full max-w-screen-lg flex-col gap-8 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">대시보드</h1>
        {admin.email && <p className="text-sm text-ink-muted">{admin.email} 님으로 로그인했어요.</p>}
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">새로 들어온 것 (아직 연락 전)</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <StatCard href="/admin/requests?status=received" label="새 강의 요청" value={show(newRequests)} highlight />
          <StatCard href="/admin/applications?status=received" label="새 지원자" value={show(newApplications)} highlight />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">등록된 데이터</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <StatCard
            href="/admin/instructors"
            label="강사 프로필"
            value={show(instructors)}
            sub={publicInstructors === null ? undefined : `공개 ${publicInstructors}명`}
          />
          <StatCard href="/admin/jobs" label="모집 중인 공고" value={show(openJobs)} />
        </div>
      </section>
    </main>
  );
}

function StatCard({
  href,
  label,
  value,
  sub,
  highlight = false,
}: {
  href: string;
  label: string;
  value: number | string;
  sub?: string;
  highlight?: boolean;
}) {
  const active = highlight && typeof value === "number" && value > 0;
  return (
    <Link href={href} className="block">
      <Card className={active ? "border-accent bg-accent-soft" : "hover:border-brand"}>
        <p className="text-sm font-medium text-ink-muted">{label}</p>
        <p className={`mt-1 text-3xl font-bold ${active ? "text-accent" : "text-ink"}`}>{value}</p>
        {sub && <p className="mt-1 text-sm text-ink-muted">{sub}</p>}
      </Card>
    </Link>
  );
}
