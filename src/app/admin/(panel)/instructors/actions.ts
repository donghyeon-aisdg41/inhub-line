"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { isUuid } from "@/lib/data/instructors";
import { PHOTO_BUCKET, isValidPhotoPath } from "@/lib/photos";
import { createClient } from "@/lib/supabase/server";
import { translateRow } from "@/lib/translate";
import {
  CLASS_FORMATS,
  COUNTRIES,
  FIELDS,
  REGIONS,
  TARGETS,
  valuesOf,
  type Option,
} from "@/lib/constants/options";

/** 공개 화면(추천, 강사 상세)의 캐시 이름. 저장하면 이 캐시를 새로 고친다. */
const INSTRUCTORS_TAG = "instructors";

export type InstructorValues = {
  nickname: string;
  intro: string;
  keywords: string; // 쉼표로 구분한 글자
  nationality: string;
  fields: string[];
  class_formats: string[];
  targets: string[];
  regions: string[];
  career: string;
  certificates: string;
  photo_path: string;
  is_public: boolean;
};

export type InstructorFormState = {
  /** 저장 시도 횟수. 폼을 새로 그려서 입력값을 정확히 되살리는 데 쓴다. */
  attempt?: number;
  error?: string;
  fieldErrors?: Partial<Record<keyof InstructorValues, string>>;
  values?: InstructorValues;
};

const KEYWORD_LIMIT = 10;
const KEYWORD_MAX_LENGTH = 20;

function readValues(formData: FormData): InstructorValues {
  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const pick = (name: string, options: readonly Option[]) => {
    const allowed = new Set(valuesOf(options));
    return [...new Set(formData.getAll(name).map(String))].filter((v) => allowed.has(v));
  };
  return {
    nickname: text("nickname"),
    intro: text("intro"),
    keywords: text("keywords"),
    nationality: text("nationality"),
    fields: pick("fields", FIELDS),
    class_formats: pick("class_formats", CLASS_FORMATS),
    targets: pick("targets", TARGETS),
    regions: pick("regions", REGIONS),
    career: text("career"),
    certificates: text("certificates"),
    photo_path: text("photo_path"),
    is_public: formData.get("is_public") === "on",
  };
}

/** '전통놀이, 음식, 아오자이' → ['전통놀이', '음식', '아오자이'] */
function parseKeywords(input: string) {
  return [
    ...new Set(
      input
        .split(/[,\n]/)
        .map((k) => k.trim().replace(/^#/, ""))
        .filter(Boolean),
    ),
  ];
}

/** 공개하려면 꼭 있어야 하는 항목 (추천이 동작하려면 필요) */
function missingForPublish(v: Pick<InstructorValues, "intro" | "fields" | "class_formats" | "targets" | "regions">) {
  const missing: string[] = [];
  if (!v.intro) missing.push("한 줄 소개");
  if (v.fields.length === 0) missing.push("수업 분야");
  if (v.class_formats.length === 0) missing.push("수업 방식");
  if (v.targets.length === 0) missing.push("대상");
  if (v.regions.length === 0) missing.push("수업 가능 지역");
  return missing;
}

export async function saveInstructor(prev: InstructorFormState, formData: FormData): Promise<InstructorFormState> {
  // 저장에 성공하면 redirect 로 이동하고, 실패하면 시도 횟수를 하나 올려서 돌려준다
  const result = await trySaveInstructor(formData);
  return { ...result, attempt: (prev.attempt ?? 0) + 1 };
}

async function trySaveInstructor(formData: FormData): Promise<InstructorFormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (id && !isUuid(id)) return { error: "잘못된 요청이에요. 목록에서 다시 들어와 주세요." };

  const values = readValues(formData);
  const keywords = parseKeywords(values.keywords);
  const fieldErrors: InstructorFormState["fieldErrors"] = {};

  if (!values.nickname) fieldErrors.nickname = "닉네임을 입력해 주세요.";
  else if (values.nickname.length > 50) fieldErrors.nickname = "닉네임은 50자까지 쓸 수 있어요.";
  if (values.intro.length > 200) fieldErrors.intro = "한 줄 소개는 200자까지 쓸 수 있어요.";
  if (!valuesOf(COUNTRIES).includes(values.nationality as never)) fieldErrors.nationality = "국적을 골라 주세요.";
  if (keywords.length > KEYWORD_LIMIT) fieldErrors.keywords = `키워드는 ${KEYWORD_LIMIT}개까지 넣을 수 있어요.`;
  else if (keywords.some((k) => k.length > KEYWORD_MAX_LENGTH))
    fieldErrors.keywords = `키워드 하나는 ${KEYWORD_MAX_LENGTH}자까지 쓸 수 있어요.`;
  if (values.photo_path && !isValidPhotoPath(values.photo_path)) fieldErrors.photo_path = "사진을 다시 올려 주세요.";

  if (values.is_public) {
    const missing = missingForPublish(values);
    if (missing.length > 0) fieldErrors.is_public = `공개하려면 ${missing.join(", ")}을(를) 채워 주세요.`;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { error: "입력한 내용을 확인해 주세요.", fieldErrors, values };
  }

  const row = {
    nickname: values.nickname,
    intro: values.intro || null,
    keywords,
    nationality: values.nationality,
    fields: values.fields,
    class_formats: values.class_formats,
    targets: values.targets,
    regions: values.regions,
    career: values.career || null,
    certificates: values.certificates || null,
    photo_path: values.photo_path || null,
    is_public: values.is_public,
  };

  const supabase = await createClient();
  let savedId = id;

  if (id) {
    const { data: before } = await supabase.from("instructor_profiles").select("photo_path").eq("id", id).maybeSingle();
    const { error } = await supabase.from("instructor_profiles").update(row).eq("id", id);
    if (error) return { error: `저장하지 못했어요: ${error.message}`, values };

    // 사진을 바꾸거나 지웠으면 예전 사진 파일 정리
    if (before?.photo_path && before.photo_path !== row.photo_path) {
      await supabase.storage.from(PHOTO_BUCKET).remove([before.photo_path]);
    }
  } else {
    const { data, error } = await supabase.from("instructor_profiles").insert(row).select("id").single();
    if (error) return { error: `저장하지 못했어요: ${error.message}`, values };
    savedId = data.id;
  }

  // 다른 언어로 볼 사람을 위해 자동 번역 (실패해도 저장은 된 상태)
  if (savedId) await translateRow(supabase, "instructor_profiles", savedId, row);

  updateTag(INSTRUCTORS_TAG);
  redirect(`/admin/instructors?saved=${encodeURIComponent(values.nickname)}`);
}

export async function deleteInstructor(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) redirect("/admin/instructors");

  const supabase = await createClient();
  const { data: before } = await supabase.from("instructor_profiles").select("photo_path").eq("id", id).maybeSingle();
  // 활동 기록은 프로필과 함께 DB에서 지워지므로(cascade), 사진 파일 목록을 먼저 챙겨 둔다
  const { data: activities } = await supabase.from("instructor_activities").select("photo_paths").eq("instructor_id", id);
  const { error } = await supabase.from("instructor_profiles").delete().eq("id", id);
  if (error) throw new Error(`삭제하지 못했어요: ${error.message}`);
  const files = [
    ...(before?.photo_path ? [before.photo_path] : []),
    ...(activities ?? []).flatMap((a: { photo_paths: string[] }) => a.photo_paths),
  ];
  if (files.length > 0) await supabase.storage.from(PHOTO_BUCKET).remove(files);

  updateTag(INSTRUCTORS_TAG);
  redirect("/admin/instructors?deleted=1");
}

/** 목록에서 공개/비공개 바로 바꾸기 */
export async function setInstructorVisibility(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const makePublic = formData.get("is_public") === "true";
  if (!isUuid(id)) redirect("/admin/instructors");

  const supabase = await createClient();

  if (makePublic) {
    const { data } = await supabase
      .from("instructor_profiles")
      .select("nickname, intro, fields, class_formats, targets, regions")
      .eq("id", id)
      .maybeSingle();
    if (!data) redirect("/admin/instructors");
    const missing = missingForPublish({ ...data, intro: data.intro ?? "" });
    if (missing.length > 0) {
      // 빠진 항목이 있으면 수정 화면으로 보내서 채우게 한다
      redirect(`/admin/instructors/${id}?missing=${encodeURIComponent(missing.join(", "))}`);
    }
  }

  const { error } = await supabase.from("instructor_profiles").update({ is_public: makePublic }).eq("id", id);
  if (error) throw new Error(`바꾸지 못했어요: ${error.message}`);

  updateTag(INSTRUCTORS_TAG);
  redirect("/admin/instructors");
}
