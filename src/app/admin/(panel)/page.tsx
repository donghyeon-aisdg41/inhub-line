// 관리자 대시보드: 아직 연락하지 않은(접수) 요청·지원 수와 등록된 데이터 수
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Notice";
import { translationEnabled } from "@/lib/translate";
import { fillTranslations } from "./translate-actions";

export const metadata: Metadata = { title: "대시보드" };

export default async function AdminDashboardPage({ searchParams }: PageProps<"/admin">) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const translated = typeof params.translated === "string" ? params.translated : null;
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

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">자동 번역</h2>
        <TranslatedNotice code={translated} />
        <Card className="flex flex-col gap-3">
          <p className="text-sm leading-relaxed text-ink-muted">
            강사 소개·경력·자격증·키워드, 공고 제목·장소·보수·설명, 수업 현장 제목·장소·후기는 저장할 때 18개 언어로 자동
            번역돼요. 기계 번역이라 어색할 수 있어요.
            {translationEnabled()
              ? " 예전에 저장한 글이나 번역이 실패한 글은 아래 버튼으로 한 번에 채울 수 있어요."
              : " 지금은 번역 열쇠(GOOGLE_TRANSLATE_API_KEY)가 없어서 번역이 꺼져 있어요. 다른 언어에서도 한국어 원문이 보여요."}
          </p>
          {translationEnabled() && (
            <form action={fillTranslations}>
              <button type="submit" className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold hover:border-brand">
                번역 채우기
              </button>
            </form>
          )}
        </Card>
      </section>
    </main>
  );
}

/** '번역 채우기' 결과 안내. code: 'nokey' | 'error' | '번역함-그대로-실패' */
function TranslatedNotice({ code }: { code: string | null }) {
  if (!code) return null;
  if (code === "nokey") return <Notice tone="warning">번역 열쇠가 없어서 번역하지 못했어요.</Notice>;
  if (code === "error") return <Notice tone="danger">번역하지 못했어요. 잠시 뒤 다시 눌러 주세요.</Notice>;
  const [done, same, failed] = code.split("-").map(Number);
  return (
    <Notice tone={failed > 0 ? "warning" : "success"}>
      새로 번역 {done || 0}개, 이미 번역됨 {same || 0}개{failed > 0 ? `, 실패 ${failed}개 (다시 눌러 보세요)` : ""}
    </Notice>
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
