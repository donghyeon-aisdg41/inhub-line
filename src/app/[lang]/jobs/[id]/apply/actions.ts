"use server";

// 일자리 지원 저장 (로그인 없음). 방문자는 등록만 할 수 있고 다시 읽을 수 없어서 .insert() 뒤에 .select() 를 붙이지 않는다.
import { redirect } from "next/navigation";
import { readI18n } from "@/i18n/form";
import { getJobForBoard } from "../../data";
import { isUuid } from "@/lib/data/instructors";
import { notifyAdmin } from "@/lib/notify";
import { isValidPhone, normalizePhone } from "@/lib/phone";
import { isCooldownError, isDuplicateError, looksLikeSpam } from "@/lib/spam";
import { createClient } from "@/lib/supabase/server";

export type ApplyValues = {
  applicant_phone: string;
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
    applicant_phone: text("applicant_phone"),
    message: text("message"),
    privacy_agreed: formData.get("privacy_agreed") === "on",
  };

  // 자동 입력 프로그램이면 저장하지 않고 완료 화면으로 보낸다 (막혔다는 걸 알려주지 않기 위해)
  if (looksLikeSpam(formData)) redirect(DONE);

  const phone = normalizePhone(v.applicant_phone);
  const fieldErrors: ApplyFormState["fieldErrors"] = {};
  if (!phone) fieldErrors.applicant_phone = E.phoneRequired;
  else if (!isValidPhone(phone)) fieldErrors.applicant_phone = E.phoneInvalid;
  if (v.message.length > 500) fieldErrors.message = E.messageTooLong;
  if (!v.privacy_agreed) fieldErrors.privacy_agreed = E.privacyRequired;
  if (Object.keys(fieldErrors).length > 0) {
    return { error: E.checkInput, fieldErrors, values: v };
  }

  const supabase = await createClient();
  // 공고가 아직 열려 있는지 먼저 본다 (아래 보안 규칙 거부가 '마감' 때문인지 '등록 안 된 번호' 때문인지 나누려고)
  const job = await getJobForBoard(jobId);
  if (!job || job.closed) return { error: E.closed, values: v };

  // 이름·국적·강사 프로필은 DB 가 전화번호로 등록된 강사를 찾아 채운다 (supabase/instructor-phone.sql)
  const { error } = await supabase.from("applications").insert({
    job_post_id: jobId,
    applicant_phone: phone,
    message: v.message || null,
    privacy_agreed: true,
  });

  if (error) {
    if (isDuplicateError(error)) {
      return { error: E.duplicate, values: v };
    }
    if (isCooldownError(error)) {
      return { error: E.cooldown, values: v };
    }
    // 등록된 강사 번호가 아닌 것 (공고는 위에서 열려 있는 걸 확인함)
    // - 42501: 보안 규칙 거부 (보통 방문자)
    // - 23502: 이름 칸이 비어 저장 거부. 관리자로 로그인한 채 지원하면 보안 규칙은 통과하지만,
    //          등록 안 된 번호라 DB 가 이름을 채우지 못해서 이 오류가 난다
    if (error.code === "42501" || error.code === "23502") {
      return { error: E.notRegistered, fieldErrors: { applicant_phone: E.notRegistered }, values: v };
    }
    console.error("지원 저장 실패", error);
    return { error: E.saveFailed, values: v };
  }

  // 지원자 이름은 DB 가 채워서 여기서는 모른다 (방문자는 지원서를 다시 읽을 수 없음). 관리자 화면에서 확인.
  notifyAdmin({
    subject: `[InHub] 새 강사 지원: ${job.title}`,
    rows: [
      ["지원한 공고", job.title],
      ["지원자", "등록된 강사 (전화번호로 확인됨) · 이름은 관리자 화면에서 확인"],
    ],
    link: { label: "관리자 화면에서 확인하기", path: `/admin/jobs/${jobId}?status=received` },
  });

  redirect(DONE);
}
