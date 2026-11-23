// 상세 화면의 '제목: 내용' 한 줄 (기관 요청·강사 지원 상세 공용)
import type { ReactNode } from "react";

export function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:gap-4">
      <dt className="text-sm font-bold text-ink-muted">{label}</dt>
      <dd className="text-base">{children}</dd>
    </div>
  );
}
