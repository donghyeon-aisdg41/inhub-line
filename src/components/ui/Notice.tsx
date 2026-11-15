import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "success" | "warning" | "danger";

const TONES: Record<Tone, string> = {
  success: "bg-brand-soft text-brand-strong",
  warning: "bg-accent-soft text-accent",
  danger: "bg-danger-soft text-danger",
};

/** 저장 완료, 주의 같은 짧은 안내 상자 */
export function Notice({ tone = "success", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <p className={cn("rounded-xl px-4 py-3 text-sm font-medium", TONES[tone])} role={tone === "success" ? "status" : "alert"}>
      {children}
    </p>
  );
}
