// 강의 요청 DB 읽기 (관리자용)
import "server-only";
import { requireAdmin } from "@/lib/auth";
import { SUBMISSION_STATUSES, valuesOf, type SubmissionStatus } from "@/lib/constants/options";
import { pageRange, paged, searchFilter } from "@/lib/data/admin-list";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/validation";
import type { LectureRequest } from "@/types/database";

// 예전 코드가 여기서 불러 쓰므로 그대로 내보낸다 (새 코드는 @/lib/validation 에서 불러 쓰기)
export { parseStatus } from "@/lib/validation";

type Linked = { id: string; nickname: string } | null;
export type RequestWithInstructor = LectureRequest & { instructor: Linked; matched: Linked };

const SELECT =
  "*, instructor:instructor_profiles!lecture_requests_instructor_id_fkey(id, nickname), matched:instructor_profiles!lecture_requests_matched_instructor_id_fkey(id, nickname)";

export async function listRequestsForAdmin(filter: { status: SubmissionStatus | null; q: string | null; page: number }) {
  await requireAdmin();
  const supabase = await createClient();
  const [from, to] = pageRange(filter.page);

  let query = supabase
    .from("lecture_requests")
    .select(SELECT, { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);
  if (filter.status) query = query.eq("status", filter.status);
  if (filter.q) query = query.or(searchFilter(filter.q, ["org_name", "contact_name"], "contact_phone"));

  const { data, error, count } = await query;
  if (error) throw new Error(`강의 요청 목록을 불러오지 못했어요: ${error.message}`);
  return paged(data as unknown as RequestWithInstructor[], count, filter.page);
}

/** 상태별 건수 (걸러 보기 버튼에 표시). 줄을 다 읽지 않고 개수만 센다. */
export async function countRequestsByStatus() {
  await requireAdmin();
  const supabase = await createClient();
  const statuses = valuesOf(SUBMISSION_STATUSES);
  const results = await Promise.all(
    [null, ...statuses].map((s) => {
      const q = supabase.from("lecture_requests").select("id", { count: "exact", head: true });
      return s ? q.eq("status", s) : q;
    }),
  );
  if (results.some((r) => r.error)) return null;
  const counts = { all: results[0].count ?? 0 } as Record<SubmissionStatus | "all", number>;
  statuses.forEach((s, i) => (counts[s] = results[i + 1].count ?? 0));
  return counts;
}

export async function getRequestForAdmin(id: string) {
  await requireAdmin();
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("lecture_requests").select(SELECT).eq("id", id).maybeSingle();
  if (error) throw new Error(`강의 요청을 불러오지 못했어요: ${error.message}`);
  return data as unknown as RequestWithInstructor | null;
}

/** 이 요청에서 만든 공고들 (지원자 수 포함) */
export async function listJobsFromRequest(requestId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("job_posts")
    .select("id, title, is_public, is_closed, applications(count)")
    .eq("request_id", requestId)
    .order("created_at", { ascending: false });
  if (error) return [];
  return (data as { id: string; title: string; is_public: boolean; is_closed: boolean; applications: { count: number }[] }[]).map(
    ({ applications, ...job }) => ({ ...job, applicationCount: applications[0]?.count ?? 0 }),
  );
}
