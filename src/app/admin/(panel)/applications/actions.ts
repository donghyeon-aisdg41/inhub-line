"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import type { SubmissionStatus } from "@/lib/constants/options";
import { isUuid } from "@/lib/data/instructors";
import { parseStatus } from "@/lib/data/requests";
import { createClient } from "@/lib/supabase/server";

const MEMO_MAX = 2000;

export type ApplicationProcessState = {
  attempt?: number;
  ok?: boolean;
  error?: string;
  values?: { status: SubmissionStatus; admin_memo: string; instructor_id: string };
};

/** 상태, 관리자 메모, 연결한 강사 프로필 저장 (같은 화면에서 결과를 보여 준다) */
export async function updateApplication(
  prev: ApplicationProcessState,
  formData: FormData,
): Promise<ApplicationProcessState> {
  await requireAdmin();
  const attempt = (prev.attempt ?? 0) + 1;
  const id = String(formData.get("id") ?? "");
  const status = parseStatus(formData.get("status"));
  const memo = String(formData.get("admin_memo") ?? "").trim().slice(0, MEMO_MAX);
  const instructorId = String(formData.get("instructor_id") ?? "");
  if (!isUuid(id) || !status) return { attempt, error: "잘못된 요청이에요. 목록에서 다시 들어와 주세요." };
  if (instructorId && !isUuid(instructorId)) return { attempt, error: "강사 프로필을 다시 골라 주세요." };

  const values = { status, admin_memo: memo, instructor_id: instructorId };
  const supabase = await createClient();
  const { error } = await supabase
    .from("applications")
    .update({ status, admin_memo: memo || null, instructor_id: instructorId || null })
    .eq("id", id);
  if (error) return { attempt, error: `저장하지 못했어요: ${error.message}`, values };

  refresh(); // 화면 위쪽 상태 표시와 연결된 강사 표시도 새로 고친다
  return { attempt, ok: true, values };
}

/** 목록에서 상태만 바로 바꾸기 */
export async function setApplicationStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = parseStatus(formData.get("status"));
  const back = String(formData.get("back") ?? "/admin/applications");
  if (!isUuid(id) || !status) redirect("/admin/applications");

  const supabase = await createClient();
  const { error } = await supabase.from("applications").update({ status }).eq("id", id);
  if (error) throw new Error(`바꾸지 못했어요: ${error.message}`);

  redirect(back.startsWith("/admin/applications") ? back : "/admin/applications");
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
