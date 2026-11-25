"use client";

// 활동 사진 미리보기 (최대 3칸). 누르면 사진을 크게 보는 창이 열리고, 옆으로 넘겨 볼 수 있다.
// 사진 수에 맞춰 칸을 나눈다: 1장이면 카드 폭을 꽉 채우는 큰 사진(4:3), 2장이면 2칸, 3장 이상이면 3칸.
import Image from "next/image";
import { useRef } from "react";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";
import { photoUrl } from "@/lib/photos";

export function PhotoStrip({ paths, title }: { paths: string[]; title: string }) {
  const { m } = useI18n();
  const t = m.activities;
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const preview = paths.slice(0, 3);
  const more = paths.length - preview.length;
  const single = preview.length === 1;
  const cols = ["grid-cols-1", "grid-cols-2", "grid-cols-3"][preview.length - 1] ?? "grid-cols-3";

  function open(index: number) {
    dialog.current?.showModal();
    const box = scroller.current;
    if (box) box.scrollTo({ left: box.clientWidth * index, behavior: "instant" });
  }

  return (
    <>
      <div className={`grid ${cols} gap-1 overflow-hidden rounded-2xl`}>
        {preview.map((p, index) => (
          <button
            key={p}
            type="button"
            onClick={() => open(index)}
            className={`relative ${single ? "aspect-[4/3]" : "aspect-square"} bg-canvas focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand`}
            aria-label={fmt(t.photoView, { title, n: index + 1 })}
          >
            <Image src={photoUrl(p)!} alt="" fill sizes={single ? "(min-width: 640px) 560px, 100vw" : "(min-width: 640px) 200px, 33vw"} className="object-cover" />
            {index === preview.length - 1 && more > 0 && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-lg font-bold text-white">
                +{more}
              </span>
            )}
          </button>
        ))}
      </div>

      <dialog
        ref={dialog}
        aria-label={fmt(t.photos, { title })}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="m-auto h-dvh max-h-none w-screen max-w-none bg-black/90 p-0 text-white backdrop:bg-black/80"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <p className="truncate text-sm font-bold">{title}</p>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="min-h-11 shrink-0 rounded-lg px-3 text-base font-bold hover:bg-white/10"
            >
              {t.close}
            </button>
          </div>
          <div ref={scroller} className="flex flex-1 snap-x snap-mandatory overflow-x-auto">
            {paths.map((p, index) => (
              <figure key={p} className="relative flex w-full shrink-0 snap-center flex-col items-center justify-center">
                <div className="relative h-full w-full">
                  <Image src={photoUrl(p)!} alt={fmt(t.photoAlt, { title, n: index + 1 })} fill sizes="100vw" className="object-contain" />
                </div>
                <figcaption className="py-3 text-sm text-white/70">
                  {index + 1} / {paths.length}
                  {paths.length > 1 && ` · ${t.swipe}`}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
