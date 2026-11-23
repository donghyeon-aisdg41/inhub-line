"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import type { SubmissionStatus } from "@/lib/constants/options";
import { NOTE_MAX, addNote, statusChangeText } from "@/lib/data/notes";
import { createClient } from "@/lib/supabase/server";
import { isUuid, parseStatus } from "@/lib/validation";

export type ProcessState = {
  attempt?: number;
  ok?: boolean;
  error?: string;
  values?: { status: SubmissionStatus; matched_instructor_id: string; note: string };
};

/** 상태·매칭 강사 저장 + 새 메모 추가 (같은 화면에 머무르며 결과를 보여 준다) */
export async function updateRequest(prev: ProcessState, formData: FormData): Promise<ProcessState> {
  const admin = await requireAdmin();
  const attempt = (prev.attempt ?? 0) + 1;
  const id = String(formData.get("id") ?? "");
  const status = parseStatus(formData.get("status"));
  const matchedId = String(formData.get("matched_instructor_id") ?? "");
  const note = String(formData.get("note") ?? "").trim().slice(0, NOTE_MAX);
  if (!isUuid(id) || !status) return { attempt, error: "잘못된 요청이에요. 목록에서 다시 들어와 주세요." };
  if (matchedId && !isUuid(matchedId)) return { attempt, error: "보낼 강사를 다시 골라 주세요." };
  const values = { status, matched_instructor_id: matchedId, note };

  const supabase = await createClient();
  const { data: before } = await supabase
    .from("lecture_requests")
    .select("status, matched_instructor_id")
    .eq("id", id)
    .maybeSingle();
  if (!before) return { attempt, error: "요청을 찾지 못했어요. 목록에서 다시 들어와 주세요." };

  const { error } = await supabase
    .from("lecture_requests")
    .update({ status, matched_instructor_id: matchedId || null })
    .eq("id", id);
  if (error) return { attempt, error: `저장하지 못했어요: ${error.message}`, values };

  const target = { request_id: id };
  if (before.status !== status) {
    await addNote(supabase, target, "status", statusChangeText(before.status, status), admin.email);
  }
  if ((before.matched_instructor_id ?? "") !== matchedId) {
    const { data: picked } = matchedId
      ? await supabase.from("instructor_profiles").select("nickname").eq("id", matchedId).maybeSingle()
      : { data: null };
    await addNote(supabase, target, "status", picked ? `보낼 강사: ${picked.nickname}` : "보낼 강사 지정을 풀었어요", admin.email);
  }
  const noteSaved = await addNote(supabase, target, "memo", note, admin.email);

  refresh(); // 화면 위쪽 상태 표시와 기록 목록도 새로 고친다
  if (!noteSaved) return { attempt, error: "상태는 저장했지만 메모를 남기지 못했어요. 잠시 뒤 다시 적어 주세요.", values };
  // 저장했으면 메모 칸은 비운다
  return { attempt, ok: true, values: { ...values, note: "" } };
}

/** 목록에서 상태만 바로 바꾸기 (되돌리기도 이걸 쓴다) */
export async function setRequestStatus(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = parseStatus(formData.get("status"));
  const rawBack = String(formData.get("back") ?? "");
  // 목록 주소(걸러 보기 포함)나 대시보드('연락했어요' 버튼)로만 돌아간다
  const back =
    rawBack.startsWith("/admin/requests") || rawBack.startsWith("/admin?") ? rawBack : "/admin/requests";
  if (!isUuid(id) || !status) redirect(back);

  const supabase = await createClient();
  const { data: before } = await supabase.from("lecture_requests").select("status").eq("id", id).maybeSingle();
  if (!before || before.status === status) redirect(back);

  const { error } = await supabase.from("lecture_requests").update({ status }).eq("id", id);
  if (error) throw new Error(`바꾸지 못했어요: ${error.message}`);
  await addNote(supabase, { request_id: id }, "status", statusChangeText(before.status, status), admin.email);

  if (formData.get("undo") === "1") redirect(back);
  const sep = back.includes("?") ? "&" : "?";
  redirect(`${back}${sep}changed=${id}&from=${before.status}&to=${status}`);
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
