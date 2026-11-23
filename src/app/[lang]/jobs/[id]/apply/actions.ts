"use server";

// 일자리 지원 저장 (로그인 없음). 방문자는 등록만 할 수 있고 다시 읽을 수 없어서 .insert() 뒤에 .select() 를 붙이지 않는다.
import { redirect } from "next/navigation";
import { NOT_IN_LIST } from "./choices";
import { readI18n } from "@/i18n/form";
import { COUNTRIES, labelOf, valuesOf } from "@/lib/constants/options";
import { isUuid } from "@/lib/data/instructors";
import { notifyAdmin } from "@/lib/notify";
import { isValidPhone, normalizePhone } from "@/lib/phone";
import { isCooldownError, isDuplicateError, looksLikeSpam } from "@/lib/spam";
import { createClient } from "@/lib/supabase/server";

export type ApplyValues = {
  /** 고른 강사 프로필 id. 목록에 없으면 NOT_IN_LIST (이름을 직접 씀), 아직 안 골랐으면 '' */
  instructor_id: string;
  applicant_name: string;
  applicant_phone: string;
  nationality: string;
  message: string;
  privacy_agreed: boolean;
};

export type ApplyFormState = {
  attempt?: number;
  error?: string;
  fieldErrors?: Partial<Record<keyof ApplyValues, string>>;
  values?: ApplyValues;
};

const DONE_PATH = "/jobs/apply/done";


export async function applyToJob(prev: ApplyFormState, formData: FormData): Promise<ApplyFormState> {
  const result = await tryApply(formData);
  return { ...result, attempt: (prev.attempt ?? 0) + 1 };
}

async function tryApply(formData: FormData): Promise<ApplyFormState> {
  // 오류 문구는 지원자가 보고 있는 언어로 (폼의 숨김 칸 lang)
  const { m, path } = await readI18n(formData);
  const E = m.jobs.apply.errors;
  const DONE = path(DONE_PATH);
  const jobId = String(formData.get("job_post_id") ?? "");
  if (!isUuid(jobId)) return { error: E.badRequest };

  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const v: ApplyValues = {
    instructor_id: text("instructor_id"),
    applicant_name: text("applicant_name"),
    applicant_phone: text("applicant_phone"),
    nationality: text("nationality"),
    message: text("message"),
    privacy_agreed: formData.get("privacy_agreed") === "on",
  };

  // 자동 입력 프로그램이면 저장하지 않고 완료 화면으로 보낸다 (막혔다는 걸 알려주지 않기 위해)
  if (looksLikeSpam(formData)) redirect(DONE);

  const supabase = await createClient();
  const phone = normalizePhone(v.applicant_phone);
  const fieldErrors: ApplyFormState["fieldErrors"] = {};

  // 이름: 강사 프로필을 골랐으면 그 프로필의 이름을 DB에서 다시 읽어 쓴다 (공개된 프로필만 읽힌다)
  let profile: { id: string; nickname: string } | null = null;
  if (isUuid(v.instructor_id)) {
    const { data } = await supabase
      .from("instructor_profiles")
      .select("id, nickname")
      .eq("id", v.instructor_id)
      .eq("is_public", true)
      .maybeSingle();
    if (data) {
      profile = data;
      v.applicant_name = data.nickname;
    } else {
      fieldErrors.instructor_id = E.pickAgain; // 그 사이 비공개가 된 프로필
    }
  } else if (v.instructor_id === NOT_IN_LIST) {
    if (!v.applicant_name) fieldErrors.applicant_name = E.nameRequired;
    else if (v.applicant_name.length > 50) fieldErrors.applicant_name = E.nameTooLong;
  } else {
    fieldErrors.instructor_id = E.pickRequired;
  }

  if (!phone) fieldErrors.applicant_phone = E.phoneRequired;
  else if (!isValidPhone(phone)) fieldErrors.applicant_phone = E.phoneInvalid;
  if (!valuesOf(COUNTRIES).includes(v.nationality as never)) fieldErrors.nationality = E.nationalityRequired;
  if (v.message.length > 500) fieldErrors.message = E.messageTooLong;
  if (!v.privacy_agreed) fieldErrors.privacy_agreed = E.privacyRequired;
  if (Object.keys(fieldErrors).length > 0) {
    return { error: E.checkInput, fieldErrors, values: v };
  }

  const row = {
    job_post_id: jobId,
    applicant_name: v.applicant_name,
    applicant_phone: phone,
    nationality: v.nationality,
    message: v.message || null,
    privacy_agreed: true,
  };
  let { error } = await supabase.from("applications").insert({ ...row, instructor_id: profile?.id ?? null });
  // 안전장치: DB 보안 규칙이 아직 '프로필 연결'을 허락하지 않으면(supabase/apply-with-profile.sql 실행 전)
  // 연결 없이 다시 저장한다. 관리자가 나중에 지원자 화면에서 직접 연결하면 된다.
  if (error?.code === "42501" && profile) {
    ({ error } = await supabase.from("applications").insert(row));
  }

  if (error) {
    if (isDuplicateError(error)) {
      return { error: E.duplicate, values: v };
    }
    if (isCooldownError(error)) {
      return { error: E.cooldown, values: v };
    }
    // 보안 규칙(RLS) 거부 = 그 사이 마감되었거나 숨겨진 공고
    if (error.code === "42501") {
      return { error: E.closed, values: v };
    }
    console.error("지원 저장 실패", error);
    return { error: E.saveFailed, values: v };
  }

  // 메일에 공고 제목을 넣으려고 읽는다 (공개된 공고라 방문자도 읽을 수 있다)
  const { data: job } = await supabase.from("job_posts").select("title").eq("id", jobId).maybeSingle();
  notifyAdmin({
    subject: `[InHub] 새 지원자: ${v.applicant_name}`,
    rows: [
      ["지원자", profile ? `${v.applicant_name} (강사 프로필에서 고름)` : v.applicant_name],
      ["국적", labelOf(COUNTRIES, v.nationality)],
      ["지원한 공고", job?.title ?? "–"],
    ],
    link: { label: "관리자 화면에서 확인하기", path: `/admin/jobs/${jobId}?status=received` },
  });

  redirect(DONE);
}
