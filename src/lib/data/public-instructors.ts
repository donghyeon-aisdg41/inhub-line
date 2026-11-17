// 강사 프로필 DB 읽기 (방문자·기관용). 공개(is_public)된 프로필만 읽힌다 (DB 보안 규칙 RLS).
import "server-only";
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
  | "career"
  | "certificates"
  | "photo_path"
>;

const COLUMNS = "id, nickname, intro, keywords, nationality, fields, class_formats, targets, regions, career, certificates, photo_path";

export async function listPublicInstructors(): Promise<PublicInstructor[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("instructor_profiles")
    .select(COLUMNS)
    .eq("is_public", true)
    .order("updated_at", { ascending: false });
  if (error) throw new Error(`강사 목록을 불러오지 못했어요: ${error.message}`);
  return data as PublicInstructor[];
}

export async function getPublicInstructor(id: string): Promise<PublicInstructor | null> {
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("instructor_profiles")
    .select(COLUMNS)
    .eq("id", id)
    .eq("is_public", true)
    .maybeSingle();
  if (error) throw new Error(`강사 프로필을 불러오지 못했어요: ${error.message}`);
  return data as PublicInstructor | null;
}
