"use server";

// 일자리 지원 저장 (로그인 없음). 방문자는 등록만 할 수 있고 다시 읽을 수 없어서 .insert() 뒤에 .select() 를 붙이지 않는다.
import { redirect } from "next/navigation";
import { COUNTRIES, labelOf, valuesOf } from "@/lib/constants/options";
import { isUuid } from "@/lib/data/instructors";
import { notifyAdmin } from "@/lib/notify";
import { isValidPhone, normalizePhone } from "@/lib/phone";
import { isCooldownError, isDuplicateError, looksLikeSpam } from "@/lib/spam";
import { createClient } from "@/lib/supabase/server";

export type ApplyValues = {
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
  const jobId = String(formData.get("job_post_id") ?? "");
  if (!isUuid(jobId)) return { error: "잘못된 요청이에요. 공고 목록에서 다시 들어와 주세요." };

  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const v: ApplyValues = {
    applicant_name: text("applicant_name"),
    applicant_phone: text("applicant_phone"),
    nationality: text("nationality"),
    message: text("message"),
    privacy_agreed: formData.get("privacy_agreed") === "on",
  };

  // 자동 입력 프로그램이면 저장하지 않고 완료 화면으로 보낸다 (막혔다는 걸 알려주지 않기 위해)
  if (looksLikeSpam(formData)) redirect(DONE_PATH);

  const phone = normalizePhone(v.applicant_phone);
  const fieldErrors: ApplyFormState["fieldErrors"] = {};
  if (!v.applicant_name) fieldErrors.applicant_name = "이름을 써 주세요.";
  else if (v.applicant_name.length > 50) fieldErrors.applicant_name = "이름은 50자까지 쓸 수 있어요.";
  if (!phone) fieldErrors.applicant_phone = "전화번호를 써 주세요.";
  else if (!isValidPhone(phone)) fieldErrors.applicant_phone = "전화번호를 다시 확인해 주세요. 예) 010-1234-5678";
  if (!valuesOf(COUNTRIES).includes(v.nationality as never)) fieldErrors.nationality = "국적을 골라 주세요.";
  if (v.message.length > 500) fieldErrors.message = "메시지는 500자까지 쓸 수 있어요.";
  if (!v.privacy_agreed) fieldErrors.privacy_agreed = "개인정보 수집에 동의해야 지원할 수 있어요.";
  if (Object.keys(fieldErrors).length > 0) {
    return { error: "빨간 글씨를 확인해 주세요.", fieldErrors, values: v };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("applications").insert({
    job_post_id: jobId,
    applicant_name: v.applicant_name,
    applicant_phone: phone,
    nationality: v.nationality,
    message: v.message || null,
    privacy_agreed: true,
  });

  if (error) {
    if (isDuplicateError(error)) {
      return { error: "이 전화번호로 이미 이 공고에 지원했어요. 아시안허브가 곧 연락드릴 거예요.", values: v };
    }
    if (isCooldownError(error)) {
      return { error: "방금 지원하셨어요. 10분 뒤에 다시 시도해 주세요.", values: v };
    }
    // 보안 규칙(RLS) 거부 = 그 사이 마감되었거나 숨겨진 공고
    if (error.code === "42501") {
      return { error: "마감된 공고라서 지원할 수 없어요. 다른 공고를 확인해 주세요.", values: v };
    }
    console.error("지원 저장 실패", error);
    return { error: "지원을 저장하지 못했어요. 잠시 뒤에 다시 시도해 주세요.", values: v };
  }

  // 메일에 공고 제목을 넣으려고 읽는다 (공개된 공고라 방문자도 읽을 수 있다)
  const { data: job } = await supabase.from("job_posts").select("title").eq("id", jobId).maybeSingle();
  notifyAdmin({
    subject: `[InHub] 새 지원자: ${v.applicant_name}`,
    rows: [
      ["지원자", v.applicant_name],
      ["국적", labelOf(COUNTRIES, v.nationality)],
      ["지원한 공고", job?.title ?? "–"],
    ],
    link: { label: "관리자 화면에서 확인하기", path: `/admin/applications?job=${jobId}&status=received` },
  });

  redirect(DONE_PATH);
}
