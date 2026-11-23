// 강사 활동 사진·후기 DB 읽기. 관리자용은 전부, 방문자용은 공개된 것만 (DB 보안 규칙 RLS).
import "server-only";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { isUuid } from "@/lib/data/instructors";
import { createClient } from "@/lib/supabase/server";
import { isMissingColumn, withoutTranslations } from "@/lib/localize";
import type { InstructorActivity, InstructorProfile } from "@/types/database";

const ORDER = { ascending: false, nullsFirst: false } as const;

/** 활동 표를 아직 DB에 만들지 않았을 때 (add-instructor-activities.sql 실행 전) */
function isMissingTable(error: { code?: string }) {
  return error.code === "PGRST205" || error.code === "42P01";
}

export async function listActivitiesForAdmin(instructorId: string) {
  await requireAdmin();
  if (!isUuid(instructorId)) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("instructor_activities")
    .select("*")
    .eq("instructor_id", instructorId)
    .order("activity_date", ORDER)
    .order("created_at", { ascending: false });
  if (error) {
    if (isMissingTable(error)) return null; // null = 아직 표가 없음
    throw new Error(`활동 목록을 불러오지 못했어요: ${error.message}`);
  }
  return data as InstructorActivity[];
}

export async function getActivityForAdmin(id: string) {
  await requireAdmin();
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("instructor_activities").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`활동을 불러오지 못했어요: ${error.message}`);
  return data as InstructorActivity | null;
}

/** 방문자에게 보여줄 활동 + 어느 강사의 활동인지 */
export type PublicActivity = Pick<
  InstructorActivity,
  "id" | "instructor_id" | "title" | "place" | "region" | "activity_date" | "photo_paths" | "review" | "review_by" | "translations"
> & {
  instructor: Pick<InstructorProfile, "id" | "nickname" | "nationality" | "photo_path">;
};

const PUBLIC_COLUMNS =
  "id, instructor_id, title, place, region, activity_date, photo_paths, review, review_by, translations, " +
  "instructor:instructor_profiles!inner(id, nickname, nationality, photo_path)";

/** 공개된 활동 (instructorId 를 주면 그 강사 것만) */
export async function listPublicActivities(instructorId?: string): Promise<PublicActivity[]> {
  await connection(); // 방문할 때마다 새로 읽기 (Next.js 16 미리 그리기 경고 방지)
  if (instructorId !== undefined && !isUuid(instructorId)) return [];
  const supabase = await createClient();
  const run = (columns: string) => {
    let query = supabase
      .from("instructor_activities")
      .select(columns)
      .eq("is_public", true)
      .order("activity_date", ORDER)
      .order("created_at", { ascending: false });
    if (instructorId) query = query.eq("instructor_id", instructorId);
    return query;
  };

  let { data, error } = await run(PUBLIC_COLUMNS);
  // 번역 칸을 DB에 아직 안 만들었으면 (add-translations.sql 실행 전) 번역 없이 읽기
  if (error && isMissingColumn(error)) ({ data, error } = await run(withoutTranslations(PUBLIC_COLUMNS)));
  if (error) {
    // 표를 만들기 전이면 사이트가 멈추지 않게 빈 목록으로
    if (isMissingTable(error)) return [];
    throw new Error(`활동 사진을 불러오지 못했어요: ${error.message}`);
  }
  return data as unknown as PublicActivity[];
}
