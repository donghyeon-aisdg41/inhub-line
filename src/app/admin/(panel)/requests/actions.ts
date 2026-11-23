"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import type { MemoState } from "../MemoForm";
import { isUuid } from "@/lib/data/instructors";
import { parseStatus } from "@/lib/data/requests";
import { createClient } from "@/lib/supabase/server";

const MEMO_MAX = 2000;

/** 관리자 메모만 저장 (같은 화면에 머무르며 결과를 보여 준다). 상태는 setRequestStatus 로 바로 바뀐다. */
export async function saveRequestMemo(prev: MemoState, formData: FormData): Promise<MemoState> {
  await requireAdmin();
  const attempt = (prev.attempt ?? 0) + 1;
  const id = String(formData.get("id") ?? "");
  const memo = String(formData.get("admin_memo") ?? "")
    .trim()
    .slice(0, MEMO_MAX);
  if (!isUuid(id)) return { attempt, error: "잘못된 요청이에요. 목록에서 다시 들어와 주세요.", memo };

  const supabase = await createClient();
  const { error } = await supabase
    .from("lecture_requests")
    .update({ admin_memo: memo || null })
    .eq("id", id);
  if (error) return { attempt, error: `저장하지 못했어요: ${error.message}`, memo };

  refresh();
  return { attempt, ok: true, memo };
}

/** 상태만 바로 바꾸기 (목록의 '연락 완료로 바꾸기', 상세의 상태 버튼) */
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
