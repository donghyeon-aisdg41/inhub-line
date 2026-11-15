// 강사 프로필 DB 읽기 (관리자용). 화면(서버 컴포넌트)에서 불러 쓴다.
import "server-only";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { InstructorProfile } from "@/types/database";

export type VisibilityFilter = "all" | "public" | "private";

export async function listInstructorsForAdmin(filter: VisibilityFilter = "all") {
  await requireAdmin();
  const supabase = await createClient();

  let query = supabase
    .from("instructor_profiles")
    .select("*")
    .order("updated_at", { ascending: false });
  if (filter === "public") query = query.eq("is_public", true);
  if (filter === "private") query = query.eq("is_public", false);

  const { data, error } = await query;
  if (error) throw new Error(`강사 목록을 불러오지 못했어요: ${error.message}`);
  return data as InstructorProfile[];
}

export async function getInstructorForAdmin(id: string) {
  await requireAdmin();
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("instructor_profiles").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`강사 프로필을 불러오지 못했어요: ${error.message}`);
  return data as InstructorProfile | null;
}

export function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
