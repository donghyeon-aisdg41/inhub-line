"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import type { SubmissionStatus } from "@/lib/constants/options";
import { isUuid } from "@/lib/data/instructors";
import { parseStatus } from "@/lib/data/requests";
import { createClient } from "@/lib/supabase/server";

const MEMO_MAX = 2000;

export type ProcessState = {
  attempt?: number;
  ok?: boolean;
  error?: string;
  values?: { status: SubmissionStatus; admin_memo: string };
};

/** 상태와 관리자 메모 저장 (같은 화면에 머무르며 결과를 보여 준다) */
export async function updateRequest(prev: ProcessState, formData: FormData): Promise<ProcessState> {
  await requireAdmin();
  const attempt = (prev.attempt ?? 0) + 1;
  const id = String(formData.get("id") ?? "");
  const status = parseStatus(formData.get("status"));
  const memo = String(formData.get("admin_memo") ?? "").trim().slice(0, MEMO_MAX);
  if (!isUuid(id) || !status) return { attempt, error: "잘못된 요청이에요. 목록에서 다시 들어와 주세요." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("lecture_requests")
    .update({ status, admin_memo: memo || null })
    .eq("id", id);
  if (error) return { attempt, error: `저장하지 못했어요: ${error.message}`, values: { status, admin_memo: memo } };

  refresh(); // 화면 위쪽 상태 표시도 새로 고친다
  return { attempt, ok: true, values: { status, admin_memo: memo } };
}

/** 목록에서 상태만 바로 바꾸기 */
export async function setRequestStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = parseStatus(formData.get("status"));
  const back = String(formData.get("back") ?? "/admin/requests");
  if (!isUuid(id) || !status) redirect("/admin/requests");

  const supabase = await createClient();
  const { error } = await supabase.from("lecture_requests").update({ status }).eq("id", id);
  if (error) throw new Error(`바꾸지 못했어요: ${error.message}`);

  // 목록 주소(걸러 보기 포함)로만 돌아간다
  redirect(back.startsWith("/admin/requests") ? back : "/admin/requests");
}

/** 삭제 (스팸이나 테스트 요청 정리용) */
export async function deleteRequest(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) redirect("/admin/requests");

  const supabase = await createClient();
  const { error } = await supabase.from("lecture_requests").delete().eq("id", id);
  if (error) throw new Error(`삭제하지 못했어요: ${error.message}`);

  redirect("/admin/requests?deleted=1");
}
