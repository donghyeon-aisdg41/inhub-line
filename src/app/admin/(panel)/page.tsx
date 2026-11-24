// 관리자 대시보드: 오늘 할 일(연락 기다리는 요청·지원, 곧 마감하는 공고)을 먼저 보여 주고, 아래에 숫자 요약
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { setApplicationStatus } from "./applications/actions";
import { setRequestStatus } from "./requests/actions";
import { PhoneLinks } from "@/components/admin/PhoneLinks";
import { UndoStatusNotice } from "@/components/admin/UndoStatusNotice";
import { Card } from "@/components/ui/Card";
import { requireAdmin } from "@/lib/auth";
import { daysUntil, formatDateTime, todayInSeoul } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "대시보드" };

/** 대시보드에 바로 보여 줄 '연락 기다리는' 줄 수 */
const WAITING_LIMIT = 5;
/** 이 날 수 안에 마감하는 공고를 '곧 마감'으로 보여 준다 */
const SOON_DAYS = 3;

export default async function AdminDashboardPage({ searchParams }: PageProps<"/admin">) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const supabase = await createClient();
  const today = todayInSeoul();
  const soon = new Date(`${today}T00:00:00Z`);
  soon.setUTCDate(soon.getUTCDate() + SOON_DAYS);
  const soonDate = soon.toISOString().slice(0, 10);

  // 개수만 센다 (줄은 읽지 않음). 실패하면 null → 화면에 '–'
  const counted = async (query: PromiseLike<{ count: number | null; error: unknown }>) => {
    const { count, error } = await query;
    return error ? null : (count ?? 0);
  };
  const head = { count: "exact", head: true } as const;

  const [newRequests, newApplications, instructors, publicInstructors, openJobs, waitingRequests, waitingApplications, soonJobs] =
    await Promise.all([
      counted(supabase.from("lecture_requests").select("id", head).eq("status", "received")),
      counted(supabase.from("applications").select("id", head).eq("status", "received")),
      counted(supabase.from("instructor_profiles").select("id", head).is("archived_at", null)),
      counted(supabase.from("instructor_profiles").select("id", head).eq("is_public", true)),
      counted(
        supabase
          .from("job_posts")
          .select("id", head)
          .eq("is_public", true)
          .eq("is_closed", false)
          .or(`deadline.is.null,deadline.gte.${today}`),
      ),
      supabase
        .from("lecture_requests")
        .select("id, org_name, contact_name, contact_phone, created_at")
        .eq("status", "received")
        .order("created_at", { ascending: true })
        .limit(WAITING_LIMIT),
      supabase
        .from("applications")
        .select("id, applicant_name, applicant_phone, created_at, job:job_posts(title)")
        .eq("status", "received")
        .order("created_at", { ascending: true })
        .limit(WAITING_LIMIT),
      supabase
        .from("job_posts")
        .select("id, title, deadline")
        .eq("is_public", true)
        .eq("is_closed", false)
        .gte("deadline", today)
        .lte("deadline", soonDate)
        .order("deadline"),
    ]);

  const show = (n: number | null) => (n === null ? "–" : n);
  const requests = waitingRequests.data ?? [];
  const applications = (waitingApplications.data ?? []) as unknown as {
    id: string;
    applicant_name: string;
    applicant_phone: string;
    created_at: string;
    job: { title: string } | null;
  }[];
  const closing = soonJobs.data ?? [];
  const nothingToDo = requests.length === 0 && applications.length === 0 && closing.length === 0;

  return (
    <main className="mx-auto flex w-full max-w-screen-lg flex-col gap-8 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">대시보드</h1>
        {admin.email && <p className="text-sm text-ink-muted">{admin.email} 님으로 로그인했어요.</p>}
      </div>

      {/* '연락했어요'를 누른 뒤: 바꾼 내용 + 되돌리기 */}
      <UndoStatusNotice
        action={params.kind === "application" ? setApplicationStatus : setRequestStatus}
        changedId={params.changed}
        from={params.from}
        to={params.to}
        back={`/admin?kind=${params.kind === "application" ? "application" : "request"}`}
      />

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">한눈에 보기</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard href="/admin/requests?status=received" label="새 기관 요청" value={show(newRequests)} highlight />
          <StatCard href="/admin/applications?status=received" label="새 강사 지원" value={show(newApplications)} highlight />
          <StatCard
            href="/admin/instructors"
            label="강사 프로필"
            value={show(instructors)}
            sub={publicInstructors === null ? undefined : `공개 ${publicInstructors}명`}
          />
          <StatCard href="/admin/jobs?show=open" label="모집 중인 공고" value={show(openJobs)} />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">오늘 할 일</h2>
        {nothingToDo ? (
          <Card className="text-sm text-ink-muted">연락을 기다리는 요청·지원이 없어요. 곧 마감하는 공고도 없어요.</Card>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            <TodoCard
              title="연락 기다리는 기관 요청"
              total={newRequests}
              moreHref="/admin/requests?status=received"
              empty="연락 기다리는 요청이 없어요."
            >
              {requests.map((r) => (
                <TodoRow key={r.id} href={`/admin/requests/${r.id}`} title={r.org_name} sub={`담당 ${r.contact_name} · ${formatDateTime(r.created_at)}`}>
                  <ContactRow phone={r.contact_phone} id={r.id} kind="request" />
                </TodoRow>
              ))}
            </TodoCard>
            <TodoCard
              title="연락 기다리는 강사 지원"
              total={newApplications}
              moreHref="/admin/applications?status=received"
              empty="연락 기다리는 지원이 없어요."
            >
              {applications.map((a) => (
                <TodoRow
                  key={a.id}
                  href={`/admin/applications/${a.id}`}
                  title={a.applicant_name}
                  sub={`${a.job?.title ?? "삭제된 공고"} · ${formatDateTime(a.created_at)}`}
                >
                  <ContactRow phone={a.applicant_phone} id={a.id} kind="application" />
                </TodoRow>
              ))}
            </TodoCard>
            {closing.length > 0 && (
              <TodoCard title={`${SOON_DAYS}일 안에 마감하는 공고`} total={closing.length} moreHref="/admin/jobs?show=open" empty="">
                {closing.map((j) => {
                  const left = daysUntil(j.deadline!, today);
                  return (
                    <TodoRow key={j.id} href={`/admin/jobs/${j.id}`} title={j.title} sub={left === 0 ? "오늘 마감" : `D-${left}`}>
                      <Link href={`/admin/jobs/${j.id}`} className="text-sm font-bold hover:underline">
                        지원자 보기
                      </Link>
                    </TodoRow>
                  );
                })}
              </TodoCard>
            )}
          </div>
        )}
        <p className="text-sm text-ink-muted">오래 기다린 순서대로 보여요. 전화·문자를 한 뒤 ‘✅ 연락했어요’를 누르면 ‘연락 완료’로 바뀌어요.</p>
      </section>
    </main>
  );
}

function TodoCard({
  title,
  total,
  moreHref,
  empty,
  children,
}: {
  title: string;
  total: number | null;
  moreHref: string;
  empty: string;
  children: ReactNode[];
}) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold">
          {title}
          {total !== null && total > 0 && <span className="ml-2 text-accent">{total}</span>}
        </h3>
        <Link href={moreHref} className="text-sm text-ink-muted hover:underline">
          전체 보기 →
        </Link>
      </div>
      {children.length === 0 ? <p className="text-sm text-ink-muted">{empty}</p> : <ul className="flex flex-col divide-y divide-line">{children}</ul>}
    </Card>
  );
}

/** 전화·문자 + '연락했어요'(누르면 바로 '연락 완료'로 바뀌고, 위에 되돌리기가 나온다) */
function ContactRow({ phone, id, kind }: { phone: string; id: string; kind: "request" | "application" }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <PhoneLinks phone={phone} />
      <form action={kind === "request" ? setRequestStatus : setApplicationStatus}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value="contacted" />
        <input type="hidden" name="back" value={`/admin?kind=${kind}`} />
        <button
          type="submit"
          className="inline-flex min-h-9 items-center rounded-lg bg-brand px-3 text-sm font-bold text-on-brand hover:brightness-110"
        >
          ✅ 연락했어요
        </button>
      </form>
    </div>
  );
}

function TodoRow({ href, title, sub, children }: { href: string; title: string; sub: string; children: ReactNode }) {
  return (
    <li className="flex flex-col gap-2 py-2 first:pt-0 last:pb-0">
      <Link href={href} className="flex flex-col hover:underline">
        <span className="font-bold">{title}</span>
        <span className="text-sm text-ink-muted">{sub}</span>
      </Link>
      {children}
    </li>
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
    // 네모 4개 높이를 맞춘다: 아래 설명 줄이 없는 칸도 같은 자리(min-h-5)를 비워 둔다.
    // h-full(부모 높이만큼 채우기)은 쓰지 않는다: 사파리에서 네모가 아래로 길게 늘어나 '오늘 할 일'과 겹쳤다
    <Link href={href} className="block">
      <Card className={active ? "border-accent bg-accent-soft" : "hover:border-brand"}>
        <p className="text-sm font-medium text-ink-muted">{label}</p>
        <p className={`mt-1 text-3xl font-bold ${active ? "text-accent" : "text-ink"}`}>{value}</p>
        <p className="mt-1 min-h-5 text-sm text-ink-muted">{sub}</p>
      </Card>
    </Link>
  );
}
