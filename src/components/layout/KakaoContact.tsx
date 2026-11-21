"use client";

// 카카오톡 채널 문의 버튼. 채널 채팅 주소가 있으면 누르면 바로 채팅, 없으면 검색 안내로 보여준다.
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { SITE_CONTACT } from "@/lib/constants/site";

const KAKAO = "inline-flex w-fit items-center justify-center rounded-[10px] bg-[#FEE500] font-bold text-[#191919]";

export function KakaoContact({ size = "md", className }: { size?: "md" | "lg"; className?: string }) {
  const { m } = useI18n();
  const sizing = size === "lg" ? "min-h-14 px-6 text-lg" : "min-h-11 px-4 text-sm";

  if (SITE_CONTACT.kakaoChatUrl) {
    return (
      <a href={SITE_CONTACT.kakaoChatUrl} target="_blank" rel="noopener noreferrer" className={cn(KAKAO, sizing, className)}>
        {m.kakao.chat}
      </a>
    );
  }

  return (
    <span className={cn(KAKAO, sizing, "flex-col items-start justify-center gap-0 py-1.5 leading-tight", className)}>
      <span>{fmt(m.kakao.channel, { channel: SITE_CONTACT.kakaoChannel })}</span>
      <span className="text-xs font-medium opacity-80">{m.kakao.search}</span>
    </span>
  );
}
