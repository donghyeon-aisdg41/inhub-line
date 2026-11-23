"use server";

// 강사 활동 사진·후기 저장/삭제 (관리자만)
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { REGIONS, valuesOf } from "@/lib/constants/options";
import { isUuid } from "@/lib/data/instructors";
import { ACTIVITY_PHOTO_LIMIT, PHOTO_BUCKET, isValidActivityPhotoPath } from "@/lib/photos";
import { createClient } from "@/lib/supabase/server";
import { translateRow } from "@/lib/translate";

export type ActivityValues = {
  title: string;
  place: string;
  region: string;
  activity_date: string;
  photo_paths: string[];
  review: string;
  review_by: string;
  is_public: boolean;
};

export type ActivityFormState = {
  attempt?: number;
  error?: string;
  fieldErrors?: Partial<Record<keyof ActivityValues, string>>;
  values?: ActivityValues;
};

function readValues(formData: FormData): ActivityValues {
  const text = (name: string) => String(formData.get(name) ?? "").trim();
  return {
    title: text("title"),
    place: text("place"),
    region: text("region"),
    activity_date: text("activity_date"),
    photo_paths: [...new Set(formData.getAll("photo_paths").map(String).filter(Boolean))],
    review: text("review"),
    review_by: text("review_by"),
    is_public: formData.get("is_public") === "on",
  };
}

function activitiesHref(instructorId: string, notice?: string) {
  return `/admin/instructors/${instructorId}${notice ? `?activity=${notice}` : ""}#activities`;
}

export async function saveActivity(prev: ActivityFormState, formData: FormData): Promise<ActivityFormState> {
  const result = await trySaveActivity(formData);
  return { ...result, attempt: (prev.attempt ?? 0) + 1 };
}

async function trySaveActivity(formData: FormData): Promise<ActivityFormState> {
  await requireAdmin();

  const instructorId = String(formData.get("instructor_id") ?? "");
  const id = String(formData.get("id") ?? "");
  if (!isUuid(instructorId) || (id && !isUuid(id))) return { error: "잘못된 요청이에요. 목록에서 다시 들어와 주세요." };

  const values = readValues(formData);
  const fieldErrors: ActivityFormState["fieldErrors"] = {};

  if (!values.title) fieldErrors.title = "어떤 수업이었는지 적어 주세요.";
  else if (values.title.length > 80) fieldErrors.title = "80자까지 쓸 수 있어요.";
  if (values.place.length > 80) fieldErrors.place = "80자까지 쓸 수 있어요.";
  if (values.region && !valuesOf(REGIONS).includes(values.region as never)) fieldErrors.region = "지역을 다시 골라 주세요.";
  if (values.activity_date && !/^\d{4}-\d{2}-\d{2}$/.test(values.activity_date))
    fieldErrors.activity_date = "날짜를 다시 골라 주세요.";
  if (values.photo_paths.length === 0) fieldErrors.photo_paths = "사진을 1장 이상 올려 주세요.";
  else if (values.photo_paths.length > ACTIVITY_PHOTO_LIMIT)
    fieldErrors.photo_paths = `사진은 ${ACTIVITY_PHOTO_LIMIT}장까지 올릴 수 있어요.`;
  else if (!values.photo_paths.every(isValidActivityPhotoPath)) fieldErrors.photo_paths = "사진을 다시 올려 주세요.";
  if (values.review.length > 300) fieldErrors.review = "후기는 300자까지 쓸 수 있어요.";
  if (values.review_by.length > 50) fieldErrors.review_by = "50자까지 쓸 수 있어요.";

  if (Object.keys(fieldErrors).length > 0) {
    return { error: "입력한 내용을 확인해 주세요.", fieldErrors, values };
  }

  const row = {
    instructor_id: instructorId,
    title: values.title,
    place: values.place || null,
    region: values.region || null,
    activity_date: values.activity_date || null,
    photo_paths: values.photo_paths,
    review: values.review || null,
    review_by: values.review ? values.review_by || null : null,
    is_public: values.is_public,
  };

  const supabase = await createClient();
  let savedId = id;

  if (id) {
    const { data: before } = await supabase.from("instructor_activities").select("photo_paths").eq("id", id).maybeSingle();
    const { error } = await supabase.from("instructor_activities").update(row).eq("id", id).eq("instructor_id", instructorId);
    if (error) return { error: `저장하지 못했어요: ${error.message}`, values };

    // 뺀 사진 파일 정리
    const removed = (before?.photo_paths ?? []).filter((p: string) => !row.photo_paths.includes(p));
    if (removed.length > 0) await supabase.storage.from(PHOTO_BUCKET).remove(removed);
  } else {
    const { data, error } = await supabase.from("instructor_activities").insert(row).select("id").single();
    if (error) return { error: `저장하지 못했어요: ${error.message}`, values };
    savedId = data.id;
  }

  // 다른 언어로 볼 사람을 위해 자동 번역 (실패해도 저장은 된 상태)
  if (savedId) await translateRow(supabase, "instructor_activities", savedId, row);

  redirect(activitiesHref(instructorId, "saved"));
}

export async function deleteActivity(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const instructorId = String(formData.get("instructor_id") ?? "");
  if (!isUuid(id) || !isUuid(instructorId)) redirect("/admin/instructors");

  const supabase = await createClient();
  const { data: before } = await supabase.from("instructor_activities").select("photo_paths").eq("id", id).maybeSingle();
  const { error } = await supabase.from("instructor_activities").delete().eq("id", id);
  if (error) throw new Error(`삭제하지 못했어요: ${error.message}`);
  if (before?.photo_paths?.length) await supabase.storage.from(PHOTO_BUCKET).remove(before.photo_paths);

  redirect(activitiesHref(instructorId, "deleted"));
}
