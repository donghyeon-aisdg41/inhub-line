// 연락처 + 바로 전화·문자 버튼 (휴대폰에서 누르면 바로 연결)
import { formatPhone } from "@/lib/phone";

export function PhoneLinks({ phone, size = "md" }: { phone: string; size?: "md" | "lg" }) {
  const big = size === "lg";
  const button =
    "inline-flex items-center justify-center rounded-lg border border-line bg-surface font-bold text-ink hover:bg-canvas " +
    (big ? "min-h-11 px-4 text-base" : "min-h-9 px-3 text-sm");

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <a href={`tel:${phone}`} className={`font-bold text-ink underline-offset-2 hover:underline ${big ? "text-lg" : ""}`}>
        {formatPhone(phone)}
      </a>
      <a href={`tel:${phone}`} className={button} aria-label={`${formatPhone(phone)}에 전화하기`}>
        전화
      </a>
      <a href={`sms:${phone}`} className={button} aria-label={`${formatPhone(phone)}에 문자 보내기`}>
        문자
      </a>
    </span>
  );
}
