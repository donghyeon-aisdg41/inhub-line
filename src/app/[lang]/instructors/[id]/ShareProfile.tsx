"use client";

// 강사 프로필 공유: 카드 이미지(1080×1350)를 공유창(휴대폰·태블릿)으로 보내고, 공유창이 없거나 막히면 이미지 파일로 내려받는다. 링크 복사도 된다.
// 브라우저는 '누른 직후'에만 공유창을 열어 준다. 카드를 만드는 데 1~3초 걸려서 노트북(특히 사파리)에서는 막히기 쉬워,
// 버튼에 마우스를 올리거나 손가락을 대는 순간 카드를 미리 받아 둔다.
import { useRef, useState } from "react";
import { useI18n } from "@/i18n/client";

/** 받은 이미지를 파일로 내려받기 (사파리·파이어폭스에서도 되게 문서에 붙였다가 떼고, 주소는 조금 뒤에 정리) */
function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export default function ShareProfile({ instructorId, nickname }: { instructorId: string; nickname: string }) {
  const { m, path } = useI18n();
  const t = m.instructor;
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const card = useRef<Promise<Blob> | null>(null);
  const pageUrl = () => window.location.origin + path(`/instructors/${instructorId}`);

  /** 카드 이미지를 한 번만 받아 둔다 (실패하면 다음에 다시) */
  function prepareCard() {
    if (!card.current) {
      card.current = fetch(path(`/instructors/${instructorId}/card`)).then((res) => {
        if (!res.ok) throw new Error("card");
        return res.blob();
      });
      card.current.catch(() => {
        card.current = null;
      });
    }
    return card.current;
  }

  async function shareCard() {
    setBusy(true);
    setSaved(false);
    try {
      const blob = await prepareCard();
      const file = new File([blob], `InHub-${nickname}.png`, { type: "image/png" });
      const data = { files: [file], title: `InHub · ${nickname}`, text: pageUrl() };
      if (navigator.canShare?.(data)) {
        try {
          await navigator.share(data);
          return;
        } catch (error) {
          // 사용자가 공유창을 닫았으면 끝. 그 밖(시간이 지나 막힘 등)은 아래에서 파일로 내려받는다
          if (error instanceof DOMException && error.name === "AbortError") return;
        }
      }
      // PC 등 공유창이 없거나 막히면 이미지 파일로 내려받고 안내
      download(blob, file.name);
      setSaved(true);
      setTimeout(() => setSaved(false), 5000);
    } catch (error) {
      console.error(error);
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
        onPointerEnter={prepareCard}
        onFocus={prepareCard}
        onTouchStart={prepareCard}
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
      <p className="w-full text-center text-sm text-ink-muted" role="status">
        {saved && `✓ ${t.cardSaved}`}
      </p>
    </div>
  );
}
