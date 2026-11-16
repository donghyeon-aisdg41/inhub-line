"use client";

// 강사 사진 올리기: 브라우저에서 Supabase Storage 로 바로 올린다
// (서버를 거치면 Vercel의 4.5MB 제한에 걸리기 때문). 올린 경로는 숨김 칸 photo_path 로 저장된다.
import Image from "next/image";
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { PHOTO_BUCKET, PHOTO_FOLDER, PHOTO_MAX_BYTES, PHOTO_TYPES, photoUrl } from "@/lib/photos";

const EXTENSIONS: Record<(typeof PHOTO_TYPES)[number], string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export default function PhotoUpload({ defaultPath, error }: { defaultPath?: string | null; error?: string }) {
  const [path, setPath] = useState(defaultPath ?? "");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setMessage(null);
    if (!PHOTO_TYPES.includes(file.type as (typeof PHOTO_TYPES)[number])) {
      setMessage("jpg, png, webp 사진만 올릴 수 있어요.");
      return;
    }
    if (file.size > PHOTO_MAX_BYTES) {
      setMessage("사진은 5MB까지 올릴 수 있어요.");
      return;
    }

    setUploading(true);
    const ext = EXTENSIONS[file.type as (typeof PHOTO_TYPES)[number]];
    const newPath = `${PHOTO_FOLDER}/${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await createClient()
      .storage.from(PHOTO_BUCKET)
      .upload(newPath, file, { contentType: file.type, cacheControl: "31536000" });
    setUploading(false);

    if (uploadError) {
      setMessage(`사진을 올리지 못했어요: ${uploadError.message}`);
      return;
    }
    setPath(newPath);
  }

  const src = photoUrl(path);

  return (
    <div className="flex items-center gap-4">
      <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-canvas">
        {src ? (
          <Image src={src} alt="강사 사진 미리보기" fill sizes="96px" className="object-cover" />
        ) : (
          <span className="flex size-full items-center justify-center text-sm text-ink-muted">사진 없음</span>
        )}
      </div>

      <div className="flex flex-col items-start gap-2">
        <input type="hidden" name="photo_path" value={path} />
        <input
          ref={fileInput}
          type="file"
          accept={PHOTO_TYPES.join(",")}
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = "";
          }}
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm font-bold hover:bg-canvas disabled:opacity-50"
          >
            {uploading ? "올리는 중…" : path ? "사진 바꾸기" : "사진 올리기"}
          </button>
          {path && !uploading && (
            <button
              type="button"
              onClick={() => setPath("")}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink-muted hover:bg-canvas"
            >
              사진 빼기
            </button>
          )}
        </div>
        <p className="text-sm text-ink-muted">jpg·png·webp, 5MB 이하. 얼굴이 잘 보이는 정사각형 사진이 좋아요.</p>
        {(message || error) && (
          <p className="text-sm font-medium text-danger" role="alert">
            {message ?? error}
          </p>
        )}
      </div>
    </div>
  );
}
