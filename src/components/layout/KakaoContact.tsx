// 카카오톡 채널 문의 버튼. 채널 채팅 주소가 있으면 누르면 바로 채팅, 없으면 검색 안내로 보여준다.
import { cn } from "@/lib/cn";
import { SITE_CONTACT } from "@/lib/constants/site";

const KAKAO = "inline-flex w-fit items-center justify-center rounded-[10px] bg-[#FEE500] font-bold text-[#191919]";

export function KakaoContact({ size = "md", className }: { size?: "md" | "lg"; className?: string }) {
  const sizing = size === "lg" ? "min-h-14 px-6 text-lg" : "min-h-11 px-4 text-sm";

  if (SITE_CONTACT.kakaoChatUrl) {
    return (
      <a href={SITE_CONTACT.kakaoChatUrl} target="_blank" rel="noopener noreferrer" className={cn(KAKAO, sizing, className)}>
        카카오톡으로 문의하기
      </a>
    );
  }

  return (
    <span className={cn(KAKAO, sizing, "flex-col items-start justify-center gap-0 py-1.5 leading-tight", className)}>
      <span>카카오톡 채널 {SITE_CONTACT.kakaoChannel}</span>
      <span className="text-xs font-medium opacity-80">카카오톡에서 ‘아시안허브’를 검색해 주세요</span>
    </span>
  );
}
