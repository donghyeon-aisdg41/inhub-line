"use client";

// 활동 사진 여러 장 올리기. 브라우저에서 바로 Storage 로 올리고, 경로는 숨김 칸 photo_paths 로 저장된다.
// 첫 번째 사진이 목록에서 대표 사진으로 보인다.
import Image from "next/image";
import { useRef, useState } from "react";
import { uploadPhoto } from "@/lib/photo-upload";
import { ACTIVITY_PHOTO_FOLDER, ACTIVITY_PHOTO_LIMIT, PHOTO_TYPES, photoUrl } from "@/lib/photos";

export default function ActivityPhotos({ defaultPaths, error }: { defaultPaths: string[]; error?: string }) {
  const [paths, setPaths] = useState(defaultPaths);
  const [uploading, setUploading] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const room = ACTIVITY_PHOTO_LIMIT - paths.length - uploading;

  async function handleFiles(files: File[]) {
    setMessage(null);
    const picked = files.slice(0, Math.max(room, 0));
    if (files.length > picked.length) setMessage(`사진은 ${ACTIVITY_PHOTO_LIMIT}장까지 올릴 수 있어요.`);
    setUploading((n) => n + picked.length);

    // 고른 순서대로 붙이기 위해 다 올린 뒤 한꺼번에 추가
    const results = await Promise.all(picked.map((file) => uploadPhoto(file, ACTIVITY_PHOTO_FOLDER)));
    setUploading((n) => n - picked.length);
    const ok = results.flatMap((r) => ("path" in r ? [r.path] : []));
    const failed = results.find((r) => "error" in r);
    if (failed && "error" in failed) setMessage(failed.error);
    if (ok.length > 0) setPaths((prev) => [...prev, ...ok]);
  }

  function moveFirst(path: string) {
    setPaths((prev) => [path, ...prev.filter((p) => p !== path)]);
  }

  return (
    <div className="flex flex-col gap-3">
      {paths.map((p) => (
        <input key={p} type="hidden" name="photo_paths" value={p} />
      ))}

      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {paths.map((p, index) => (
          <li key={p} className="relative aspect-square overflow-hidden rounded-xl bg-canvas">
            <Image src={photoUrl(p)!} alt={`활동 사진 ${index + 1}`} fill sizes="160px" className="object-cover" />
            {index === 0 && (
              <span className="absolute top-1.5 left-1.5 rounded-md bg-black/70 px-1.5 py-0.5 text-xs font-bold text-white">
                대표
              </span>
            )}
            <div className="absolute inset-x-1.5 bottom-1.5 flex gap-1">
              {index > 0 && (
                <button
                  type="button"
                  onClick={() => moveFirst(p)}
                  className="flex-1 rounded-md bg-black/70 py-1 text-xs font-bold text-white hover:bg-black"
                >
                  대표로
                </button>
              )}
              <button
                type="button"
                onClick={() => setPaths((prev) => prev.filter((x) => x !== p))}
                aria-label={`활동 사진 ${index + 1} 빼기`}
                className="ml-auto rounded-md bg-black/70 px-2 py-1 text-xs font-bold text-white hover:bg-danger"
              >
                빼기
              </button>
            </div>
          </li>
        ))}
        {Array.from({ length: uploading }, (_, i) => (
          <li key={`uploading-${i}`} className="flex aspect-square items-center justify-center rounded-xl bg-canvas text-sm text-ink-muted">
            올리는 중…
          </li>
        ))}
        {room > 0 && (
          <li>
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-line text-sm font-bold text-ink-muted hover:border-brand hover:text-ink"
            >
              <span className="text-2xl leading-none">+</span>
              사진 추가
            </button>
          </li>
        )}
      </ul>

      <input
        ref={fileInput}
        type="file"
        multiple
        accept={PHOTO_TYPES.join(",")}
        className="sr-only"
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          if (files.length > 0) void handleFiles(files);
          e.target.value = "";
        }}
      />

      <p className="text-sm text-ink-muted">
        jpg·png·webp, 5MB가 넘는 사진은 자동으로 줄여서 올려요. {ACTIVITY_PHOTO_LIMIT}장까지. 여러 장을 한 번에 고를 수 있어요.
      </p>
      {(message || error) && (
        <p className="text-sm font-medium text-danger" role="alert">
          {message ?? error}
        </p>
      )}
    </div>
  );
}
