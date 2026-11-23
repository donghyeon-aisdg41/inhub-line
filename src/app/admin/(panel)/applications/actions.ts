"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import type { SubmissionStatus } from "@/lib/constants/options";
import { NOTE_MAX, addNote, statusChangeText } from "@/lib/data/notes";
import { createClient } from "@/lib/supabase/server";
import { isUuid, parseStatus } from "@/lib/validation";

export type ApplicationProcessState = {
  attempt?: number;
  ok?: boolean;
  /** 저장하면서 같이 한 일 (예: 기관 요청도 매칭 완료로 바꿈) */
  done?: string[];
  error?: string;
  values?: { status: SubmissionStatus; instructor_id: string; note: string };
};

type Supabase = Awaited<ReturnType<typeof createClient>>;

/**
 * 지원자를 '매칭 완료'로 바꿨을 때 연결된 곳도 맞춘다.
 * - 이 공고가 기관 요청에서 나왔으면: 그 요청도 '매칭 완료' + 보낼 강사(비어 있을 때만)
 * - '공고도 마감하기'를 골랐으면: 공고 마감
 */
async function syncMatched(
  supabase: Supabase,
  app: { id: string; applicant_name: string; job_post_id: string },
  instructorId: string,
  closeJob: boolean,
  by: string | null,
) {
  const done: string[] = [];
  const { data: job } = await supabase
    .from("job_posts")
    .select("id, title, is_closed, request_id")
    .eq("id", app.job_post_id)
    .maybeSingle();
  if (!job) return done;

  if (closeJob && !job.is_closed) {
    const { error } = await supabase.from("job_posts").update({ is_closed: true }).eq("id", job.id);
    if (!error) {
      updateTag("jobs");
      done.push(`‘${job.title}’ 공고를 마감했어요.`);
    }
  }

  if (job.request_id) {
    const { data: req } = await supabase
      .from("lecture_requests")
      .select("id, org_name, status, matched_instructor_id")
      .eq("id", job.request_id)
      .maybeSingle();
    if (req && req.status !== "matched") {
      const patch: { status: "matched"; matched_instructor_id?: string } = { status: "matched" };
      if (!req.matched_instructor_id && instructorId) patch.matched_instructor_id = instructorId;
      const { error } = await supabase.from("lecture_requests").update(patch).eq("id", req.id);
      if (!error) {
        await addNote(
          supabase,
          { request_id: req.id },
          "status",
          statusChangeText(req.status, "matched", `공고 지원자 ${app.applicant_name} 님 매칭`),
          by,
        );
        done.push(`‘${req.org_name}’ 기관 요청도 매칭 완료로 바꿨어요.`);
      }
    }
  }
  return done;
}

/** 상태, 연결한 강사 프로필 저장 + 새 메모 추가 (같은 화면에서 결과를 보여 준다) */
export async function updateApplication(
  prev: ApplicationProcessState,
  formData: FormData,
): Promise<ApplicationProcessState> {
  const admin = await requireAdmin();
  const attempt = (prev.attempt ?? 0) + 1;
  const id = String(formData.get("id") ?? "");
  const status = parseStatus(formData.get("status"));
  const note = String(formData.get("note") ?? "").trim().slice(0, NOTE_MAX);
  const instructorId = String(formData.get("instructor_id") ?? "");
  const closeJob = formData.get("close_job") === "on";
  if (!isUuid(id) || !status) return { attempt, error: "잘못된 요청이에요. 목록에서 다시 들어와 주세요." };
  if (instructorId && !isUuid(instructorId)) return { attempt, error: "강사 프로필을 다시 골라 주세요." };

  const values = { status, instructor_id: instructorId, note };
  const supabase = await createClient();
  const { data: before } = await supabase
    .from("applications")
    .select("id, status, instructor_id, applicant_name, job_post_id")
    .eq("id", id)
    .maybeSingle();
  if (!before) return { attempt, error: "지원 기록을 찾지 못했어요. 목록에서 다시 들어와 주세요." };

  const { error } = await supabase
    .from("applications")
    .update({ status, instructor_id: instructorId || null })
    .eq("id", id);
  if (error) return { attempt, error: `저장하지 못했어요: ${error.message}`, values };

  const target = { application_id: id };
  if (before.status !== status) {
    await addNote(supabase, target, "status", statusChangeText(before.status, status), admin.email);
  }
  if ((before.instructor_id ?? "") !== instructorId) {
    const { data: picked } = instructorId
      ? await supabase.from("instructor_profiles").select("nickname").eq("id", instructorId).maybeSingle()
      : { data: null };
    await addNote(supabase, target, "status", picked ? `강사 프로필 연결: ${picked.nickname}` : "강사 프로필 연결을 풀었어요", admin.email);
  }
  const noteSaved = await addNote(supabase, target, "memo", note, admin.email);

  const done = status === "matched" ? await syncMatched(supabase, before, instructorId, closeJob, admin.email) : [];

  refresh(); // 화면 위쪽 상태 표시, 연결된 강사, 기록도 새로 고친다
  if (!noteSaved) return { attempt, done, error: "저장했지만 메모를 남기지 못했어요. 잠시 뒤 다시 적어 주세요.", values };
  return { attempt, ok: true, done, values: { ...values, note: "" } };
}

/** 목록에서 상태만 바로 바꾸기 (되돌리기도 이걸 쓴다) */
export async function setApplicationStatus(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = parseStatus(formData.get("status"));
  const rawBack = String(formData.get("back") ?? "");
  // 지원자 목록, 공고 화면의 '지원자' 탭, 대시보드('연락했어요' 버튼)로만 돌아간다
  const back = ["/admin/applications", "/admin/jobs/", "/admin?"].some((p) => rawBack.startsWith(p)) ? rawBack : "/admin/applications";
  if (!isUuid(id) || !status) redirect(back);

  const supabase = await createClient();
  const { data: before } = await supabase.from("applications").select("status").eq("id", id).maybeSingle();
  if (!before || before.status === status) redirect(back);

  const { error } = await supabase.from("applications").update({ status }).eq("id", id);
  if (error) throw new Error(`바꾸지 못했어요: ${error.message}`);
  await addNote(supabase, { application_id: id }, "status", statusChangeText(before.status, status), admin.email);

  if (formData.get("undo") === "1") redirect(back);
  const sep = back.includes("?") ? "&" : "?";
  redirect(`${back}${sep}changed=${id}&from=${before.status}&to=${status}`);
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
