"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import type { MemoState } from "../MemoForm";
import { isUuid } from "@/lib/data/instructors";
import { parseStatus } from "@/lib/data/requests";
import { createClient } from "@/lib/supabase/server";

const MEMO_MAX = 2000;

/** 관리자 메모만 저장 (같은 화면에서 결과를 보여 준다). 상태는 setApplicationStatus 로 바로 바뀐다. */
export async function saveApplicationMemo(prev: MemoState, formData: FormData): Promise<MemoState> {
  await requireAdmin();
  const attempt = (prev.attempt ?? 0) + 1;
  const id = String(formData.get("id") ?? "");
  const memo = String(formData.get("admin_memo") ?? "").trim().slice(0, MEMO_MAX);
  if (!isUuid(id)) return { attempt, error: "잘못된 요청이에요. 목록에서 다시 들어와 주세요.", memo };

  const supabase = await createClient();
  const { error } = await supabase.from("applications").update({ admin_memo: memo || null }).eq("id", id);
  if (error) return { attempt, error: `저장하지 못했어요: ${error.message}`, memo };

  refresh();
  return { attempt, ok: true, memo };
}

/** 이 지원자와 강사 프로필 연결 (기록용. 비우면 연결을 푼다) */
export async function setApplicationInstructor(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const instructorId = String(formData.get("instructor_id") ?? "");
  if (!isUuid(id) || (instructorId && !isUuid(instructorId))) redirect("/admin/applications");

  const supabase = await createClient();
  const { error } = await supabase
    .from("applications")
    .update({ instructor_id: instructorId || null })
    .eq("id", id);
  if (error) throw new Error(`저장하지 못했어요: ${error.message}`);

  redirect(`/admin/applications/${id}?linked=1`);
}

/** 상태만 바로 바꾸기 (목록의 '연락 완료로 바꾸기', 상세의 상태 버튼) */
export async function setApplicationStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = parseStatus(formData.get("status"));
  const back = String(formData.get("back") ?? "/admin/applications");
  if (!isUuid(id) || !status) redirect("/admin/applications");

  const supabase = await createClient();
  const { error } = await supabase.from("applications").update({ status }).eq("id", id);
  if (error) throw new Error(`바꾸지 못했어요: ${error.message}`);

  // 지원자 목록이나 공고 상세(지원자 탭)로만 돌아간다
  redirect(back.startsWith("/admin/applications") || back.startsWith("/admin/jobs/") ? back : "/admin/applications");
}

/** 삭제 (스팸이나 테스트 지원 정리용) */
export async function deleteApplication(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) redirect("/admin/applications");

  const supabase = await createClient();
  const { error } = await supabase.from("applications").delete().eq("id", id);
  if (error) throw new Error(`삭제하지 못했어요: ${error.message}`);

  redirect("/admin/applications?deleted=1");
}
