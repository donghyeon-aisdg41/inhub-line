// 강사 프로필 DB 읽기 (관리자용). 화면(서버 컴포넌트)에서 불러 쓴다.
import "server-only";
import { requireAdmin } from "@/lib/auth";
import { pageRange, paged, searchFilter } from "@/lib/data/admin-list";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/validation";
import type { InstructorProfile } from "@/types/database";

// 다른 화면(일자리 게시판 등)이 여기서 불러 쓰므로 그대로 내보낸다 (새 코드는 @/lib/validation 에서 불러 쓰기)
export { isUuid };

/** archived: 보관함 */
export type VisibilityFilter = "all" | "public" | "private" | "archived";

export async function listInstructorsForAdmin(filter: { show: VisibilityFilter; q: string | null; page: number }) {
  await requireAdmin();
  const supabase = await createClient();
  const [from, to] = pageRange(filter.page);

  let query = supabase
    .from("instructor_profiles")
    .select("*", { count: "exact" })
    .order("updated_at", { ascending: false })
    .range(from, to);
  if (filter.show === "archived") query = query.not("archived_at", "is", null);
  else query = query.is("archived_at", null);
  if (filter.show === "public") query = query.eq("is_public", true);
  if (filter.show === "private") query = query.eq("is_public", false);
  if (filter.q) query = query.or(searchFilter(filter.q, ["nickname", "intro"]));

  const { data, error, count } = await query;
  if (error) throw new Error(`강사 목록을 불러오지 못했어요: ${error.message}`);
  return paged(data as InstructorProfile[], count, filter.page);
}

export async function getInstructorForAdmin(id: string) {
  await requireAdmin();
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("instructor_profiles").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`강사 프로필을 불러오지 못했어요: ${error.message}`);
  return data as InstructorProfile | null;
}
