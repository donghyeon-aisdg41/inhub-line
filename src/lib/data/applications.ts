// 일자리 지원자 DB 읽기 (관리자용)
import "server-only";
import { requireAdmin } from "@/lib/auth";
import { SUBMISSION_STATUSES, valuesOf, type SubmissionStatus } from "@/lib/constants/options";
import { pageRange, paged, searchFilter } from "@/lib/data/admin-list";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/validation";
import type { Application } from "@/types/database";

export type ApplicationWithLinks = Application & {
  job: { id: string; title: string; request_id: string | null; is_closed: boolean } | null;
  instructor: { id: string; nickname: string } | null;
};

const SELECT = "*, job:job_posts(id, title, request_id, is_closed), instructor:instructor_profiles(id, nickname)";

export async function listApplicationsForAdmin(filter: {
  status: SubmissionStatus | null;
  jobId: string | null;
  q: string | null;
  page: number;
}) {
  await requireAdmin();
  const supabase = await createClient();
  const [from, to] = pageRange(filter.page);

  let query = supabase
    .from("applications")
    .select(SELECT, { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);
  if (filter.status) query = query.eq("status", filter.status);
  if (filter.jobId && isUuid(filter.jobId)) query = query.eq("job_post_id", filter.jobId);
  if (filter.q) query = query.or(searchFilter(filter.q, ["applicant_name"], "applicant_phone"));

  const { data, error, count } = await query;
  if (error) throw new Error(`지원자 목록을 불러오지 못했어요: ${error.message}`);
  return paged(data as unknown as ApplicationWithLinks[], count, filter.page);
}

/** 상태별 건수 (공고로 걸러 보는 중이면 그 공고 안에서만 센다). 줄을 다 읽지 않고 개수만 센다. */
export async function countApplicationsByStatus(jobId: string | null) {
  await requireAdmin();
  const supabase = await createClient();
  const statuses = valuesOf(SUBMISSION_STATUSES);
  const results = await Promise.all(
    [null, ...statuses].map((s) => {
      let q = supabase.from("applications").select("id", { count: "exact", head: true });
      if (jobId && isUuid(jobId)) q = q.eq("job_post_id", jobId);
      return s ? q.eq("status", s) : q;
    }),
  );
  if (results.some((r) => r.error)) return null;
  const counts = { all: results[0].count ?? 0 } as Record<SubmissionStatus | "all", number>;
  statuses.forEach((s, i) => (counts[s] = results[i + 1].count ?? 0));
  return counts;
}

export async function getApplicationForAdmin(id: string) {
  await requireAdmin();
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("applications").select(SELECT).eq("id", id).maybeSingle();
  if (error) throw new Error(`지원 정보를 불러오지 못했어요: ${error.message}`);
  return data as unknown as ApplicationWithLinks | null;
}

export type InstructorChoice = { id: string; nickname: string; nationality: string; is_public: boolean };

/** 강사 고르기용 (지원자 연결, 요청의 매칭 강사): 보관한 강사는 빼고, 국적이 같은 강사를 앞에 둔다 */
export async function listInstructorChoices(nationality: string | null): Promise<InstructorChoice[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("instructor_profiles")
    .select("id, nickname, nationality, is_public")
    .is("archived_at", null)
    .order("nickname");
  if (error) return [];
  return [...data].sort((a, b) => Number(b.nationality === nationality) - Number(a.nationality === nationality));
}
