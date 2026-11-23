// 관리자 메모·상태 변경 기록 (admin_notes) 읽기·쓰기
import "server-only";
import { requireAdmin } from "@/lib/auth";
import { SUBMISSION_STATUSES, labelOf, type SubmissionStatus } from "@/lib/constants/options";
import { createClient } from "@/lib/supabase/server";
import type { AdminNote } from "@/types/database";

type Supabase = Awaited<ReturnType<typeof createClient>>;
export type NoteTarget = { request_id: string } | { application_id: string };

export const NOTE_MAX = 2000;

/** 요청이나 지원 하나에 붙은 기록 (최신이 위). 표가 아직 없으면 null */
export async function listNotes(target: NoteTarget): Promise<AdminNote[] | null> {
  await requireAdmin();
  const supabase = await createClient();
  const [column, id] = Object.entries(target)[0];
  const { data, error } = await supabase
    .from("admin_notes")
    .select("*")
    .eq(column, id)
    .order("created_at", { ascending: false });
  if (error) return null;
  return data as AdminNote[];
}

/** 기록 남기기. 실패해도 본래 작업(상태 저장 등)은 막지 않고 false 를 돌려준다. */
export async function addNote(
  supabase: Supabase,
  target: NoteTarget,
  kind: AdminNote["kind"],
  body: string,
  createdBy: string | null,
) {
  const text = body.trim().slice(0, NOTE_MAX);
  if (!text) return true;
  const { error } = await supabase.from("admin_notes").insert({ ...target, kind, body: text, created_by: createdBy });
  if (error) console.error("[admin_notes] 기록 실패:", error.message);
  return !error;
}

/** '접수 → 연락 완료' 같은 상태 변경 문구 */
export function statusChangeText(from: SubmissionStatus, to: SubmissionStatus, extra?: string) {
  const label = (s: SubmissionStatus) => labelOf(SUBMISSION_STATUSES, s);
  return `상태: ${label(from)} → ${label(to)}${extra ? ` (${extra})` : ""}`;
}
