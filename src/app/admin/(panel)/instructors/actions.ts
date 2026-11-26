"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { PHOTO_BUCKET, isValidPhotoPath } from "@/lib/photos";
import { addNote } from "@/lib/data/notes";
import { createClient } from "@/lib/supabase/server";
import { isValidPhone, normalizePhone } from "@/lib/phone";
import { isUuid } from "@/lib/validation";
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
  phone: string; // 관리자 전용 (instructor_contacts)
  intro: string;
  keywords: string; // 쉼표로 구분한 글자
  nationality: string;
  fields: string[];
  class_formats: string[];
  targets: string[];
  regions: string[];
  nationwide: boolean;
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
    phone: text("phone"),
    intro: text("intro"),
    keywords: text("keywords"),
    nationality: text("nationality"),
    fields: pick("fields", FIELDS),
    class_formats: pick("class_formats", CLASS_FORMATS),
    targets: pick("targets", TARGETS),
    regions: pick("regions", REGIONS),
    nationwide: formData.get("nationwide") === "on",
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
  const admin = await requireAdmin();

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
  const phone = normalizePhone(values.phone);
  if (phone && !isValidPhone(phone)) fieldErrors.phone = "전화번호를 다시 확인해 주세요. 예) 010-1234-5678";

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
    nationwide: values.nationwide,
    career: values.career || null,
    certificates: values.certificates || null,
    photo_path: values.photo_path || null,
    is_public: values.is_public,
  };

  // 지원자 화면에서 '이 지원자로 새 프로필 만들기'로 왔으면, 만든 뒤 그 지원과 연결한다
  const applicationId = String(formData.get("application_id") ?? "");
  const supabase = await createClient();
  let savedId = id;
  let phoneSaved = true;

  // 같은 전화번호가 다른 강사에게 있으면 저장하지 않는다 (지원할 때 누구인지 헷갈리므로)
  if (phone) {
    const { data: taken } = await supabase
      .from("instructor_contacts")
      .select("instructor_id")
      .eq("phone", phone)
      .neq("instructor_id", id || "00000000-0000-0000-0000-000000000000")
      .maybeSingle();
    if (taken) return { error: "입력한 내용을 확인해 주세요.", fieldErrors: { phone: "이 번호는 이미 다른 강사 프로필에 있어요." }, values };
  }

  if (id) {
    const { data: before } = await supabase
      .from("instructor_profiles")
      .select("photo_path, archived_at")
      .eq("id", id)
      .maybeSingle();
    // 보관함에 있는 프로필은 공개하지 않는다 (먼저 꺼내야 함)
    if (before?.archived_at) row.is_public = false;
    const { error } = await supabase.from("instructor_profiles").update(row).eq("id", id);
    if (error) return { error: `저장하지 못했어요: ${error.message}`, values };
    phoneSaved = await savePhone(supabase, id, phone);

    // 사진을 바꾸거나 지웠으면 예전 사진 파일 정리
    if (before?.photo_path && before.photo_path !== row.photo_path) {
      await supabase.storage.from(PHOTO_BUCKET).remove([before.photo_path]);
    }
  } else {
    const { data, error } = await supabase.from("instructor_profiles").insert(row).select("id").single();
    if (error) return { error: `저장하지 못했어요: ${error.message}`, values };
    savedId = data.id;
    phoneSaved = await savePhone(supabase, savedId, phone);

    if (isUuid(applicationId)) {
      const { error: linkError } = await supabase
        .from("applications")
        .update({ instructor_id: savedId })
        .eq("id", applicationId)
        .is("instructor_id", null);
      if (!linkError) {
        await addNote(supabase, { application_id: applicationId }, "status", `강사 프로필 연결: ${values.nickname} (새로 만듦)`, admin.email);
        updateTag(INSTRUCTORS_TAG);
        redirect(`/admin/applications/${applicationId}?linked=1${phoneSaved ? "" : "&phoneError=1"}`);
      }
    }
  }

  updateTag(INSTRUCTORS_TAG);
  // 저장한 뒤에도 같은 화면에 머물러서 이어서 고칠 수 있게 한다
  redirect(`/admin/instructors/${savedId}?saved=1${phoneSaved ? "" : "&phoneError=1"}`);
}

/** 강사 전화번호를 관리자 전용 표에 저장 (비우면 지운다). 표가 아직 없는 등 실패하면 false */
async function savePhone(supabase: Awaited<ReturnType<typeof createClient>>, instructorId: string, phone: string) {
  const { error } = phone
    ? await supabase
        .from("instructor_contacts")
        .upsert({ instructor_id: instructorId, phone, updated_at: new Date().toISOString() })
    : await supabase.from("instructor_contacts").delete().eq("instructor_id", instructorId);
  if (error) console.error("강사 전화번호 저장 실패", error);
  return !error;
}

/** 보관함에 넣기 (삭제 대신). 보관하면 사이트에서 숨기고, 목록·강사 고르기에서도 빠진다. */
export async function archiveInstructor(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) redirect("/admin/instructors");

  const supabase = await createClient();
  const { error } = await supabase
    .from("instructor_profiles")
    .update({ archived_at: new Date().toISOString(), is_public: false })
    .eq("id", id);
  if (error) throw new Error(`보관하지 못했어요: ${error.message}`);

  updateTag(INSTRUCTORS_TAG);
  redirect("/admin/instructors?archived=1");
}

/** 보관함에서 꺼내기 (비공개 상태로 돌아온다) */
export async function restoreInstructor(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) redirect("/admin/instructors");

  const supabase = await createClient();
  const { error } = await supabase.from("instructor_profiles").update({ archived_at: null }).eq("id", id);
  if (error) throw new Error(`꺼내지 못했어요: ${error.message}`);

  updateTag(INSTRUCTORS_TAG);
  redirect(`/admin/instructors/${id}?restored=1`);
}

/** 영구 삭제: 보관함에 있는 프로필만 지울 수 있다 (사진·활동 기록도 함께 지워진다) */
export async function deleteInstructor(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) redirect("/admin/instructors");

  const supabase = await createClient();
  const { data: before } = await supabase
    .from("instructor_profiles")
    .select("photo_path, archived_at")
    .eq("id", id)
    .maybeSingle();
  if (!before) redirect("/admin/instructors?show=archived");
  if (!before.archived_at) redirect(`/admin/instructors/${id}`);
  // 활동 기록은 프로필과 함께 DB에서 지워지므로(cascade), 사진 파일 목록을 먼저 챙겨 둔다
  const { data: activities } = await supabase.from("instructor_activities").select("photo_paths").eq("instructor_id", id);
  const { error } = await supabase.from("instructor_profiles").delete().eq("id", id);
  if (error) throw new Error(`삭제하지 못했어요: ${error.message}`);
  const files = [
    ...(before.photo_path ? [before.photo_path] : []),
    ...(activities ?? []).flatMap((a: { photo_paths: string[] }) => a.photo_paths),
  ];
  if (files.length > 0) await supabase.storage.from(PHOTO_BUCKET).remove(files);

  updateTag(INSTRUCTORS_TAG);
  redirect("/admin/instructors?show=archived&deleted=1");
}

/** 목록에서 공개/비공개 바로 바꾸기. 공개하려는데 빠진 항목이 있으면 목록에 안내를 띄운다. */
export async function setInstructorVisibility(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const makePublic = formData.get("is_public") === "true";
  const rawBack = String(formData.get("back") ?? "");
  const back = rawBack.startsWith("/admin/instructors") ? rawBack : "/admin/instructors";
  if (!isUuid(id)) redirect(back);

  const supabase = await createClient();

  if (makePublic) {
    const { data } = await supabase
      .from("instructor_profiles")
      .select("nickname, intro, fields, class_formats, targets, regions")
      .eq("id", id)
      .maybeSingle();
    if (!data) redirect(back);
    const missing = missingForPublish({ ...data, intro: data.intro ?? "" });
    if (missing.length > 0) {
      const sep = back.includes("?") ? "&" : "?";
      redirect(`${back}${sep}missing=${encodeURIComponent(missing.join(", "))}&mid=${id}&mname=${encodeURIComponent(data.nickname)}`);
    }
  }

  const { error } = await supabase.from("instructor_profiles").update({ is_public: makePublic }).eq("id", id);
  if (error) throw new Error(`바꾸지 못했어요: ${error.message}`);

  updateTag(INSTRUCTORS_TAG);
  redirect(back);
}
