// 브라우저에서 Supabase Storage 로 사진을 바로 올린다
// (서버를 거치면 Vercel의 4.5MB 제한에 걸리기 때문). 관리자 화면에서만 쓴다.
import { createClient } from "@/lib/supabase/client";
import { PHOTO_BUCKET, PHOTO_MAX_BYTES, PHOTO_TYPES } from "@/lib/photos";

const EXTENSIONS: Record<(typeof PHOTO_TYPES)[number], string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** 사진 하나를 folder 에 올리고, 성공하면 { path }, 실패하면 { error: 안내 문구 } */
export async function uploadPhoto(file: File, folder: string): Promise<{ path: string } | { error: string }> {
  const type = file.type as (typeof PHOTO_TYPES)[number];
  if (!PHOTO_TYPES.includes(type)) return { error: "jpg, png, webp 사진만 올릴 수 있어요." };
  if (file.size > PHOTO_MAX_BYTES) return { error: "사진은 5MB까지 올릴 수 있어요." };

  const path = `${folder}/${crypto.randomUUID()}.${EXTENSIONS[type]}`;
  const { error } = await createClient()
    .storage.from(PHOTO_BUCKET)
    .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) return { error: `사진을 올리지 못했어요: ${error.message}` };
  return { path };
}
