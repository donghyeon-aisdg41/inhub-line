// 일자리 지원자 DB 읽기 (관리자용)
import "server-only";
import { requireAdmin } from "@/lib/auth";
import { SUBMISSION_STATUSES, valuesOf, type SubmissionStatus } from "@/lib/constants/options";
import { isUuid } from "@/lib/data/instructors";
import { createClient } from "@/lib/supabase/server";
import type { Application } from "@/types/database";

export type ApplicationWithLinks = Application & {
  job: { id: string; title: string } | null;
  instructor: { id: string; nickname: string } | null;
};

const SELECT = "*, job:job_posts(id, title), instructor:instructor_profiles(id, nickname)";

export async function listApplicationsForAdmin(filter: { status: SubmissionStatus | null; jobId: string | null }) {
  await requireAdmin();
  const supabase = await createClient();

  let query = supabase.from("applications").select(SELECT).order("created_at", { ascending: false });
  if (filter.status) query = query.eq("status", filter.status);
  if (filter.jobId && isUuid(filter.jobId)) query = query.eq("job_post_id", filter.jobId);

  const { data, error } = await query;
  if (error) throw new Error(`지원자 목록을 불러오지 못했어요: ${error.message}`);
  return data as ApplicationWithLinks[];
}

/** 상태별 건수 (공고로 걸러 보는 중이면 그 공고 안에서만 센다) */
export async function countApplicationsByStatus(jobId: string | null) {
  await requireAdmin();
  const supabase = await createClient();
  let query = supabase.from("applications").select("status");
  if (jobId && isUuid(jobId)) query = query.eq("job_post_id", jobId);
  const { data, error } = await query;
  if (error) return null;
  const counts = { all: data.length } as Record<SubmissionStatus | "all", number>;
  for (const s of valuesOf(SUBMISSION_STATUSES)) counts[s] = 0;
  for (const row of data) counts[row.status as SubmissionStatus] += 1;
  return counts;
}

export async function getApplicationForAdmin(id: string) {
  await requireAdmin();
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("applications").select(SELECT).eq("id", id).maybeSingle();
  if (error) throw new Error(`지원 정보를 불러오지 못했어요: ${error.message}`);
  return data as ApplicationWithLinks | null;
}

/** 연결할 강사 프로필 고르기용: 국적이 같은 강사를 앞에 둔다 */
export async function listInstructorChoices(nationality: string | null) {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("instructor_profiles")
    .select("id, nickname, nationality, is_public")
    .order("nickname");
  if (error) return [];
  return [...data].sort((a, b) => Number(b.nationality === nationality) - Number(a.nationality === nationality));
}
