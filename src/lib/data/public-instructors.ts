// 강사 프로필 DB 읽기 (방문자·기관용). 공개(is_public)된 프로필만 읽힌다 (DB 보안 규칙 RLS).
import "server-only";
import { connection } from "next/server";
import { isUuid } from "@/lib/data/instructors";
import { createClient } from "@/lib/supabase/server";
import type { InstructorProfile } from "@/types/database";

/** 방문자에게 보여줄 항목만 (관리용 날짜 등은 빼기) */
export type PublicInstructor = Pick<
  InstructorProfile,
  | "id"
  | "nickname"
  | "intro"
  | "keywords"
  | "nationality"
  | "fields"
  | "class_formats"
  | "targets"
  | "regions"
  | "nationwide"
  | "career"
  | "certificates"
  | "photo_path"
>;

const COLUMNS = "id, nickname, intro, keywords, nationality, fields, class_formats, targets, regions, nationwide, career, certificates, photo_path";

/** nationwide 칸을 만드는 SQL(supabase/add-nationwide.sql)을 실행하기 전에도 사이트가 열리게, 그 칸 없이 다시 읽는다 */
const COLUMNS_BEFORE_SQL = COLUMNS.replace(" nationwide,", "");
const isMissingColumn = (error: { code?: string } | null) => error?.code === "42703" || error?.code === "PGRST204";

export async function listPublicInstructors(): Promise<PublicInstructor[]> {
  await connection(); // 방문할 때마다 새로 읽기 (Next.js 16 미리 그리기 경고 방지)
  const supabase = await createClient();
  const run = (columns: string) =>
    supabase.from("instructor_profiles").select(columns).eq("is_public", true).order("updated_at", { ascending: false });
  let { data, error } = await run(COLUMNS);
  if (isMissingColumn(error)) ({ data, error } = await run(COLUMNS_BEFORE_SQL));
  if (error) throw new Error(`강사 목록을 불러오지 못했어요: ${error.message}`);
  return data as unknown as PublicInstructor[];
}

export async function getPublicInstructor(id: string): Promise<PublicInstructor | null> {
  await connection(); // 방문할 때마다 새로 읽기 (Next.js 16 미리 그리기 경고 방지)
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const run = (columns: string) =>
    supabase.from("instructor_profiles").select(columns).eq("id", id).eq("is_public", true).maybeSingle();
  let { data, error } = await run(COLUMNS);
  if (isMissingColumn(error)) ({ data, error } = await run(COLUMNS_BEFORE_SQL));
  if (error) throw new Error(`강사 프로필을 불러오지 못했어요: ${error.message}`);
  return data as unknown as PublicInstructor | null;
}

/** 일자리 지원 폼의 이름 선택칸용: 공개된 강사의 이름·국적만 (이름 가나다순) */
export async function listInstructorNamesForApply(): Promise<{ id: string; nickname: string; nationality: string }[]> {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("instructor_profiles")
    .select("id, nickname, nationality")
    .eq("is_public", true);
  // 못 읽어도 지원은 할 수 있게 빈 목록 (그러면 폼은 '직접 쓰기'로 시작한다)
  if (error) return [];
  return data.sort((a, b) => a.nickname.localeCompare(b.nickname, "ko"));
}
