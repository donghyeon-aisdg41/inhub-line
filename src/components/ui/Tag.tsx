import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "brand" | "accent";

const TONES: Record<Tone, string> = {
  neutral: "bg-canvas text-ink-muted",
  brand: "bg-brand-soft text-brand-strong",
  accent: "bg-accent-soft text-accent",
};

/** 키워드, 분야 같은 작은 꼬리표 */
export function Tag({ tone = "neutral", className, ...props }: { tone?: Tone } & ComponentProps<"span">) {
  return (
    <span
      className={cn("inline-flex items-center rounded-full px-3 py-1 text-sm font-medium", TONES[tone], className)}
      {...props}
    />
  );
}
