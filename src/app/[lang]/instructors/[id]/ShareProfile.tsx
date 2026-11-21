"use client";

// 강사 프로필 공유: 카드 이미지(1080×1350)를 휴대폰 공유창으로 보내거나, 공유창이 없으면 이미지를 내려받는다. 링크 복사도 된다.
import { useState } from "react";
import { useI18n } from "@/i18n/client";

export default function ShareProfile({ instructorId, nickname }: { instructorId: string; nickname: string }) {
  const { m, path } = useI18n();
  const t = m.instructor;
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const pageUrl = () => window.location.origin + path(`/instructors/${instructorId}`);

  async function shareCard() {
    setBusy(true);
    try {
      const res = await fetch(path(`/instructors/${instructorId}/card`));
      if (!res.ok) throw new Error("card");
      const blob = await res.blob();
      const file = new File([blob], `InHub-${nickname}.png`, { type: "image/png" });
      const data = { files: [file], title: `InHub · ${nickname}`, text: pageUrl() };
      if (navigator.canShare?.(data)) {
        await navigator.share(data);
      } else {
        // PC 등 공유창이 없으면 이미지 파일로 내려받기
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        a.click();
        URL.revokeObjectURL(a.href);
      }
    } catch (error) {
      // 사용자가 공유창을 닫은 경우(AbortError)는 조용히 넘어간다
      if (!(error instanceof DOMException && error.name === "AbortError")) console.error(error);
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(pageUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(t.copyLink, pageUrl());
    }
  }

  return (
    <div className="flex flex-wrap justify-center gap-2" aria-label={t.share} role="group">
      <button
        type="button"
        onClick={shareCard}
        disabled={busy}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-bold hover:border-brand disabled:opacity-60"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
        </svg>
        {busy ? t.makingCard : t.shareCard}
      </button>
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-bold hover:border-brand"
        aria-live="polite"
      >
        {copied ? `✓ ${t.copied}` : t.copyLink}
      </button>
    </div>
  );
}
