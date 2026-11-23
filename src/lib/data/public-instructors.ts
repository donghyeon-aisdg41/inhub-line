// 강사 프로필 DB 읽기 (방문자·기관용). 공개(is_public)된 프로필만 읽힌다 (DB 보안 규칙 RLS).
import "server-only";
import { connection } from "next/server";
import { isUuid } from "@/lib/data/instructors";
import { createClient } from "@/lib/supabase/server";
import { isMissingColumn, withoutTranslations } from "@/lib/localize";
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
  | "translations"
>;

const COLUMNS =
  "id, nickname, intro, keywords, nationality, fields, class_formats, targets, regions, career, certificates, photo_path, translations";

export async function listPublicInstructors(): Promise<PublicInstructor[]> {
  await connection(); // 방문할 때마다 새로 읽기 (Next.js 16 미리 그리기 경고 방지)
  const supabase = await createClient();
  const run = (columns: string) =>
    supabase.from("instructor_profiles").select(columns).eq("is_public", true).order("updated_at", { ascending: false });
  let { data, error } = await run(COLUMNS);
  // 번역 칸을 DB에 아직 안 만들었으면 (add-translations.sql 실행 전) 번역 없이 읽기
  if (error && isMissingColumn(error)) ({ data, error } = await run(withoutTranslations(COLUMNS)));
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
  if (error && isMissingColumn(error)) ({ data, error } = await run(withoutTranslations(COLUMNS)));
  if (error) throw new Error(`강사 프로필을 불러오지 못했어요: ${error.message}`);
  return data as unknown as PublicInstructor | null;
}
