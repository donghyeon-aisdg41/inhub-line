// 강의 요청 DB 읽기 (관리자용)
import "server-only";
import { requireAdmin } from "@/lib/auth";
import { SUBMISSION_STATUSES, valuesOf, type SubmissionStatus } from "@/lib/constants/options";
import { isUuid } from "@/lib/data/instructors";
import { createClient } from "@/lib/supabase/server";
import type { LectureRequest } from "@/types/database";

export type RequestWithInstructor = LectureRequest & {
  instructor: { id: string; nickname: string } | null;
};

export function parseStatus(value: unknown): SubmissionStatus | null {
  return valuesOf(SUBMISSION_STATUSES).includes(value as SubmissionStatus) ? (value as SubmissionStatus) : null;
}

export async function listRequestsForAdmin(status: SubmissionStatus | null) {
  await requireAdmin();
  const supabase = await createClient();

  let query = supabase
    .from("lecture_requests")
    .select("*, instructor:instructor_profiles(id, nickname)")
    .order("created_at", { ascending: false });
  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error) throw new Error(`강의 요청 목록을 불러오지 못했어요: ${error.message}`);
  return data as RequestWithInstructor[];
}

/** 상태별 건수 (걸러 보기 버튼에 표시) */
export async function countRequestsByStatus() {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("lecture_requests").select("status");
  if (error) return null;
  const counts = { all: data.length } as Record<SubmissionStatus | "all", number>;
  for (const s of valuesOf(SUBMISSION_STATUSES)) counts[s] = 0;
  for (const row of data) counts[row.status as SubmissionStatus] += 1;
  return counts;
}

export async function getRequestForAdmin(id: string) {
  await requireAdmin();
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lecture_requests")
    .select("*, instructor:instructor_profiles(id, nickname)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`강의 요청을 불러오지 못했어요: ${error.message}`);
  return data as RequestWithInstructor | null;
}
