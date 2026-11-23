"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { COUNTRIES, FIELDS, REGIONS, TARGETS, valuesOf, type Option } from "@/lib/constants/options";
import { createClient } from "@/lib/supabase/server";
import { regionInAddress } from "@/lib/region";
import { isUuid } from "@/lib/validation";

/**
 * 공고 상태 (하나만 고른다). DB에는 is_public·is_closed 두 칸으로 저장한다.
 * draft: 작성 중(게시판에 안 보임) / open: 모집 중 / closed: 마감(게시판에 '마감'으로 보이고 지원 불가)
 */
export type JobState = "draft" | "open" | "closed";
const JOB_STATES: JobState[] = ["draft", "open", "closed"];

/** 공개 화면(일자리 게시판)의 캐시 이름 */
const JOBS_TAG = "jobs";

export type JobValues = {
  title: string;
  fields: string[];
  country: string;
  targets: string[];
  event_date: string;
  event_time: string;
  region: string;
  place: string;
  pay: string;
  deadline: string;
  headcount: string;
  description: string;
  state: JobState;
  /** 이 공고가 나온 강의 요청 id (없으면 빈칸) */
  request_id: string;
};

export type JobFormState = {
  attempt?: number;
  error?: string;
  fieldErrors?: Partial<Record<keyof JobValues, string>>;
  values?: JobValues;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function readValues(formData: FormData): JobValues {
  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const pick = (name: string, options: readonly Option[]) => {
    const allowed = new Set(valuesOf(options));
    return [...new Set(formData.getAll(name).map(String))].filter((v) => allowed.has(v));
  };
  return {
    title: text("title"),
    fields: pick("fields", FIELDS),
    country: text("country"),
    targets: pick("targets", TARGETS),
    event_date: text("event_date"),
    event_time: text("event_time"),
    region: text("region"),
    place: text("place"),
    pay: text("pay"),
    deadline: text("deadline"),
    headcount: text("headcount"),
    description: text("description"),
    state: JOB_STATES.includes(formData.get("state") as JobState) ? (formData.get("state") as JobState) : "open",
    request_id: text("request_id"),
  };
}

export async function saveJob(prev: JobFormState, formData: FormData): Promise<JobFormState> {
  const result = await trySaveJob(formData);
  return { ...result, attempt: (prev.attempt ?? 0) + 1 };
}

async function trySaveJob(formData: FormData): Promise<JobFormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (id && !isUuid(id)) return { error: "잘못된 요청이에요. 목록에서 다시 들어와 주세요." };

  const v = readValues(formData);
  const fieldErrors: JobFormState["fieldErrors"] = {};

  if (!v.title) fieldErrors.title = "공고 제목을 입력해 주세요.";
  else if (v.title.length > 100) fieldErrors.title = "제목은 100자까지 쓸 수 있어요.";
  if (v.fields.length === 0) fieldErrors.fields = "수업 분야를 하나 이상 골라 주세요.";
  if (v.country && !valuesOf(COUNTRIES).includes(v.country as never)) fieldErrors.country = "국가를 다시 골라 주세요.";
  if (v.region && !valuesOf(REGIONS).includes(v.region as never)) fieldErrors.region = "지역을 다시 골라 주세요.";
  // 장소가 시·도로 시작하면 지역과 맞는지 본다 (예: 지역 '강원'인데 장소 '경상북도 …')
  const placeRegion = regionInAddress(v.place);
  if (placeRegion && v.region && placeRegion !== v.region)
    fieldErrors.place = `장소는 ${REGIONS.find((r) => r.value === placeRegion)?.label}인데 지역은 ${REGIONS.find((r) => r.value === v.region)?.label}(으)로 골라져 있어요. 둘 중 하나를 고쳐 주세요.`;
  if (v.event_date && !DATE_PATTERN.test(v.event_date)) fieldErrors.event_date = "날짜를 다시 골라 주세요.";
  if (v.deadline && !DATE_PATTERN.test(v.deadline)) fieldErrors.deadline = "마감일을 다시 골라 주세요.";
  if (v.event_date && v.deadline && v.deadline > v.event_date)
    fieldErrors.deadline = "마감일은 수업 날짜보다 늦을 수 없어요.";

  let headcount: number | null = null;
  if (v.headcount) {
    headcount = Number(v.headcount);
    if (!Number.isInteger(headcount) || headcount < 1 || headcount > 999)
      fieldErrors.headcount = "모집 인원은 1~999 사이 숫자로 적어 주세요.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { error: "입력한 내용을 확인해 주세요.", fieldErrors, values: v };
  }

  const row = {
    title: v.title,
    fields: v.fields,
    country: v.country || null,
    targets: v.targets,
    event_date: v.event_date || null,
    event_time: v.event_time || null,
    region: v.region || null,
    place: v.place || null,
    pay: v.pay || null,
    deadline: v.deadline || null,
    headcount,
    description: v.description || null,
    is_public: v.state !== "draft",
    is_closed: v.state === "closed",
    request_id: isUuid(v.request_id) ? v.request_id : null,
  };

  const supabase = await createClient();
  const { data: saved, error } = id
    ? await supabase.from("job_posts").update(row).eq("id", id).select("id").single()
    : await supabase.from("job_posts").insert(row).select("id").single();
  if (error) return { error: `저장하지 못했어요: ${error.message}`, values: v };

  updateTag(JOBS_TAG);
  // 저장한 뒤에도 같은 화면에 머물러서 이어서 고칠 수 있게 한다
  redirect(`/admin/jobs/${saved.id}?saved=1`);
}

/** 목록에서 마감 / 다시 모집 */
export async function setJobClosed(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) redirect("/admin/jobs");
  const closed = formData.get("is_closed") === "true";
  const rawBack = String(formData.get("back") ?? "");
  const back = rawBack.startsWith("/admin/jobs") ? rawBack : "/admin/jobs";

  const supabase = await createClient();
  const { error } = await supabase.from("job_posts").update({ is_closed: closed }).eq("id", id);
  if (error) throw new Error(`바꾸지 못했어요: ${error.message}`);

  updateTag(JOBS_TAG);
  redirect(back);
}

/** 삭제: 지원자가 있는 공고는 지원 기록이 함께 지워지므로 막고, 마감 처리를 안내한다 */
export async function deleteJob(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) redirect("/admin/jobs");

  const supabase = await createClient();
  const { count } = await supabase
    .from("applications")
    .select("id", { count: "exact", head: true })
    .eq("job_post_id", id);
  if ((count ?? 0) > 0) redirect(`/admin/jobs/${id}?cannotDelete=1`);

  const { error } = await supabase.from("job_posts").delete().eq("id", id);
  if (error) throw new Error(`삭제하지 못했어요: ${error.message}`);

  updateTag(JOBS_TAG);
  redirect("/admin/jobs?deleted=1");
}
