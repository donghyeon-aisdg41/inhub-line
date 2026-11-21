// 강사 사진·활동 사진 (Supabase Storage 'instructor-photos' 공개 버킷)
import { supabaseUrl } from "@/lib/supabase/env";

export const PHOTO_BUCKET = "instructor-photos";
/** 버킷 안에서 강사 프로필 사진을 두는 폴더 */
export const PHOTO_FOLDER = "profiles";
/** 버킷 안에서 활동 사진을 두는 폴더 */
export const ACTIVITY_PHOTO_FOLDER = "activities";
/** 활동 하나에 올릴 수 있는 사진 수 (DB 제약과 같게) */
export const ACTIVITY_PHOTO_LIMIT = 6;
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024; // 5MB (버킷 설정과 같게)
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

/** DB의 사진 경로 → 화면에 보여줄 공개 주소 */
export function photoUrl(path: string | null | undefined) {
  if (!path) return null;
  return `${supabaseUrl}/storage/v1/object/public/${PHOTO_BUCKET}/${path}`;
}

function isPathIn(folder: string, path: string) {
  return new RegExp(`^${folder}/[0-9a-f-]{36}\.(jpg|png|webp)$`).test(path);
}

/** 우리가 올린 사진 경로 형식인지 (폼으로 넘어온 값을 그대로 믿지 않기 위해) */
export function isValidPhotoPath(path: string) {
  return isPathIn(PHOTO_FOLDER, path);
}

export function isValidActivityPhotoPath(path: string) {
  return isPathIn(ACTIVITY_PHOTO_FOLDER, path);
}
