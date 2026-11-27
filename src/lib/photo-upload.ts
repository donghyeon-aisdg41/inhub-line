// 브라우저에서 Supabase Storage 로 사진을 바로 올린다
// (서버를 거치면 Vercel의 4.5MB 제한에 걸리기 때문). 관리자 화면에서만 쓴다.
// 5MB 이하 사진은 그대로, 5MB가 넘는 사진(요즘 휴대폰 원본 등)은 브라우저에서 줄여서(긴 쪽 2400px, JPG) 올린다.
import { createClient } from "@/lib/supabase/client";
import { PHOTO_BUCKET, PHOTO_MAX_BYTES, PHOTO_TYPES } from "@/lib/photos";

const EXTENSIONS: Record<(typeof PHOTO_TYPES)[number], string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** 줄일 때 사진의 긴 쪽 길이 (사이트에서 보기에는 충분히 선명하다) */
const SHRINK_MAX_SIDE = 2400;

/** 큰 사진을 JPG 로 줄인다. 5MB 아래로 못 줄이거나 사진을 못 읽으면 null */
async function shrinkPhoto(file: File): Promise<File | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode(); // 휴대폰 사진의 회전 정보(EXIF)는 브라우저가 알아서 반영한다
    const scale = Math.min(1, SHRINK_MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.round(img.naturalWidth * scale);
    const height = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#ffffff"; // 투명한 png 는 흰 바탕으로
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    // 화질을 조금씩 낮춰 가며 5MB 아래가 되는 첫 결과를 쓴다
    for (const quality of [0.85, 0.75, 0.6]) {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
      if (blob && blob.size <= PHOTO_MAX_BYTES) {
        return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
      }
    }
    return null;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** 사진 하나를 folder 에 올리고, 성공하면 { path }, 실패하면 { error: 안내 문구 } */
export async function uploadPhoto(original: File, folder: string): Promise<{ path: string } | { error: string }> {
  if (!PHOTO_TYPES.includes(original.type as (typeof PHOTO_TYPES)[number])) {
    return { error: "jpg, png, webp 사진만 올릴 수 있어요." };
  }
  let file = original;
  if (file.size > PHOTO_MAX_BYTES) {
    const smaller = await shrinkPhoto(file);
    if (!smaller) return { error: "사진이 너무 커서 줄이지 못했어요. 다른 사진을 골라 주세요." };
    file = smaller;
  }
  const type = file.type as (typeof PHOTO_TYPES)[number];

  const path = `${folder}/${crypto.randomUUID()}.${EXTENSIONS[type]}`;
  const { error } = await createClient()
    .storage.from(PHOTO_BUCKET)
    .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) return { error: `사진을 올리지 못했어요: ${error.message}` };
  return { path };
}
