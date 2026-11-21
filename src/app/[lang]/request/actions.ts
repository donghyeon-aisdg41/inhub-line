"use server";

// 강의 요청 저장 (로그인 없음). 방문자는 등록만 할 수 있고 다시 읽을 수 없어서 .insert() 뒤에 .select() 를 붙이지 않는다.
import { redirect } from "next/navigation";
import { readI18n } from "@/i18n/form";
import { COUNTRIES, FIELDS, REGIONS, labelOf } from "@/lib/constants/options";
import { isUuid } from "@/lib/data/instructors";
import { notifyAdmin } from "@/lib/notify";
import { isComplete, parseAnswers } from "@/lib/find-answers";
import { isValidPhone, normalizePhone } from "@/lib/phone";
import { isCooldownError, looksLikeSpam } from "@/lib/spam";
import { createClient } from "@/lib/supabase/server";

export type RequestValues = {
  org_name: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  message: string;
  privacy_agreed: boolean;
};

export type RequestFormState = {
  attempt?: number;
  error?: string;
  fieldErrors?: Partial<Record<keyof RequestValues, string>>;
  values?: RequestValues;
};

const DONE_PATH = "/request/done";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function submitRequest(prev: RequestFormState, formData: FormData): Promise<RequestFormState> {
  const result = await trySubmit(formData);
  return { ...result, attempt: (prev.attempt ?? 0) + 1 };
}

async function trySubmit(formData: FormData): Promise<RequestFormState> {
  // 오류 문구는 방문자가 보고 있는 언어로 (폼의 숨김 칸 lang)
  const { m, path } = await readI18n(formData);
  const E = m.request.errors;
  const DONE = path(DONE_PATH);
  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const v: RequestValues = {
    org_name: text("org_name"),
    contact_name: text("contact_name"),
    contact_phone: text("contact_phone"),
    contact_email: text("contact_email"),
    message: text("message"),
    privacy_agreed: formData.get("privacy_agreed") === "on",
  };

  // 질문 답변은 숨김 칸(answers)에 주소 형식으로 담겨 온다. 선택지에 없는 값은 parseAnswers 가 버린다.
  const answers = parseAnswers(new URLSearchParams(text("answers")));
  if (!isComplete(answers)) {
    return { error: E.incomplete, values: v };
  }
  const instructorId = text("instructor_id");

  // 자동 입력 프로그램이면 저장하지 않고 완료 화면으로 보낸다 (막혔다는 걸 알려주지 않기 위해)
  if (looksLikeSpam(formData)) redirect(DONE);

  const phone = normalizePhone(v.contact_phone);
  const fieldErrors: RequestFormState["fieldErrors"] = {};
  if (!v.org_name) fieldErrors.org_name = E.orgRequired;
  else if (v.org_name.length > 100) fieldErrors.org_name = E.orgTooLong;
  if (!v.contact_name) fieldErrors.contact_name = E.nameRequired;
  else if (v.contact_name.length > 50) fieldErrors.contact_name = E.nameTooLong;
  if (!phone) fieldErrors.contact_phone = E.phoneRequired;
  else if (!isValidPhone(phone)) fieldErrors.contact_phone = E.phoneInvalid;
  if (v.contact_email && (!EMAIL_PATTERN.test(v.contact_email) || v.contact_email.length > 200))
    fieldErrors.contact_email = E.emailInvalid;
  if (v.message.length > 2000) fieldErrors.message = E.messageTooLong;
  if (!v.privacy_agreed) fieldErrors.privacy_agreed = E.privacyRequired;
  if (Object.keys(fieldErrors).length > 0) {
    return { error: E.checkInput, fieldErrors, values: v };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("lecture_requests").insert({
    fields: answers.fields,
    country: answers.country,
    targets: answers.targets,
    headcount_range: answers.headcount,
    region: answers.region,
    address: answers.address || null,
    preferred_date: answers.date,
    preferred_time: answers.time || null,
    schedule_flexible: answers.flexible,
    class_format: answers.format,
    budget_range: answers.budget,
    includes_material_cost: answers.material,
    instructor_id: isUuid(instructorId) ? instructorId : null,
    org_name: v.org_name,
    contact_name: v.contact_name,
    contact_phone: phone,
    contact_email: v.contact_email || null,
    message: v.message || null,
    privacy_agreed: true,
  });

  if (error) {
    if (isCooldownError(error)) {
      return { error: E.cooldown, values: v };
    }
    // 고른 강사 프로필이 그 사이 삭제되면 FK 오류(23503)가 난다
    if (error.code === "23503") {
      return { error: E.instructorChanged, values: v };
    }
    console.error("강의 요청 저장 실패", error);
    return { error: E.saveFailed, values: v };
  }

  notifyAdmin({
    subject: `[InHub] 새 강의 요청: ${v.org_name}`,
    rows: [
      ["기관", v.org_name],
      ["담당자", v.contact_name],
      ["분야", answers.fields.map((f) => labelOf(FIELDS, f)).join(", ")],
      ["국가", labelOf(COUNTRIES, answers.country)],
      ["지역", labelOf(REGIONS, answers.region)],
      ["일시", answers.flexible ? "협의 가능" : [answers.date, answers.time].filter(Boolean).join(" ")],
    ],
    link: { label: "관리자 화면에서 확인하기", path: "/admin/requests?status=received" },
  });

  redirect(DONE);
}
