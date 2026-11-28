"use client";

// 강사 사진 올리기: 브라우저에서 Supabase Storage 로 바로 올린다
// (서버를 거치면 Vercel의 4.5MB 제한에 걸리기 때문). 올린 경로는 숨김 칸 photo_path 로 저장된다.
import Image from "next/image";
import { useRef, useState } from "react";
import { uploadPhoto } from "@/lib/photo-upload";
import { PHOTO_FOLDER, PHOTO_TYPES, photoUrl } from "@/lib/photos";

export default function PhotoUpload({ defaultPath, error }: { defaultPath?: string | null; error?: string }) {
  const [path, setPath] = useState(defaultPath ?? "");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setMessage(null);
    setUploading(true);
    const result = await uploadPhoto(file, PHOTO_FOLDER);
    setUploading(false);
    if ("error" in result) setMessage(result.error);
    else setPath(result.path);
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
        <p className="text-sm text-ink-muted">jpg·png·webp (5MB가 넘으면 자동으로 줄여서 올려요). 얼굴이 잘 보이는 정사각형 사진이 좋아요.</p>
        {(message || error) && (
          <p className="text-sm font-medium text-danger" role="alert">
            {message ?? error}
          </p>
        )}
      </div>
    </div>
  );
}
