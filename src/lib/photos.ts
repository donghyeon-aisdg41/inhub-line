// 강사 사진 (Supabase Storage 'instructor-photos' 공개 버킷)
import { supabaseUrl } from "@/lib/supabase/env";

export const PHOTO_BUCKET = "instructor-photos";
/** 버킷 안에서 강사 사진을 두는 폴더 */
export const PHOTO_FOLDER = "profiles";
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024; // 5MB (버킷 설정과 같게)
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

/** DB의 photo_path → 화면에 보여줄 공개 주소 */
export function photoUrl(path: string | null | undefined) {
  if (!path) return null;
  return `${supabaseUrl}/storage/v1/object/public/${PHOTO_BUCKET}/${path}`;
}

/** 우리가 올린 사진 경로 형식인지 (폼으로 넘어온 값을 그대로 믿지 않기 위해) */
export function isValidPhotoPath(path: string) {
  return new RegExp(`^${PHOTO_FOLDER}/[0-9a-f-]{36}\\.(jpg|png|webp)$`).test(path);
}
