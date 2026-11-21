"use server";

// 강의 요청 저장 (로그인 없음). 방문자는 등록만 할 수 있고 다시 읽을 수 없어서 .insert() 뒤에 .select() 를 붙이지 않는다.
// 두 가지 길: ① 맞춤 질문 답변(answers)을 가지고 온 요청  ② 강사 상세에서 바로 온 요청 (수업 정보는 d_* 칸에 아는 만큼만)
import { redirect } from "next/navigation";
import { readI18n } from "@/i18n/form";
import { COUNTRIES, FIELDS, HEADCOUNT_RANGES, REGIONS, TARGETS, labelOf, valuesOf, type Option } from "@/lib/constants/options";
import { isUuid } from "@/lib/data/instructors";
import { getPublicInstructor } from "@/lib/data/public-instructors";
import { notifyAdmin } from "@/lib/notify";
import { isComplete, parseAnswers, type FindAnswers } from "@/lib/find-answers";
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
  // 바로 요청할 때만 (모두 선택)
  d_date?: string;
  d_time?: string;
  d_flexible?: boolean;
  d_headcount?: string;
  d_region?: string;
  d_target?: string;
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
    d_date: text("d_date"),
    d_time: text("d_time"),
    d_flexible: formData.get("d_flexible") === "on",
    d_headcount: text("d_headcount"),
    d_region: text("d_region"),
    d_target: text("d_target"),
  };
  const instructorId = text("instructor_id");

  // ① 질문 답변은 숨김 칸(answers)에 주소 형식으로 담겨 온다. 선택지에 없는 값은 parseAnswers 가 버린다.
  let answers = parseAnswers(new URLSearchParams(text("answers")));
  const direct = !isComplete(answers);
  if (direct) {
    // ② 강사 상세에서 바로 온 요청: 강사가 있어야 하고, 나라는 그 강사의 국적으로
    if (!isUuid(instructorId)) return { error: E.incomplete, values: v };
    const instructor = await getPublicInstructor(instructorId);
    if (!instructor) return { error: E.instructorChanged, values: v };
    answers = directAnswers(v, instructor.nationality);
  }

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
      ["요청 방식", direct ? "강사 상세에서 바로 요청" : "맞춤 질문"],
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

/** 바로 요청의 수업 정보(d_*)를 질문 답변 모양으로. 모르는 값·선택지에 없는 값은 비워 둔다. */
function directAnswers(v: RequestValues, country: string): FindAnswers {
  const pick = (value: string | undefined, options: readonly Option[]) =>
    value && valuesOf(options).includes(value) ? value : null;
  const date = v.d_date && /^\d{4}-\d{2}-\d{2}$/.test(v.d_date) ? v.d_date : null;
  const target = pick(v.d_target, TARGETS);
  return {
    fields: [],
    country,
    targets: target ? [target] : [],
    headcount: pick(v.d_headcount, HEADCOUNT_RANGES),
    region: pick(v.d_region, REGIONS),
    address: "",
    date,
    time: (v.d_time ?? "").slice(0, 50),
    // 날짜를 고르지 않았으면 협의 가능으로 본다
    flexible: Boolean(v.d_flexible) || !date,
    format: null,
    budget: null,
    material: false,
  };
}
