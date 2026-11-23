import Link from "@/i18n/Link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "md" | "lg";

type StyleProps = {
  variant?: Variant;
  /** lg: 강사용 화면처럼 크게 누르는 버튼 */
  size?: Size;
  /** 가로 꽉 채우기 */
  full?: boolean;
};

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand text-on-brand hover:brightness-90",
  secondary: "border border-ink bg-surface text-ink hover:border-brand hover:text-brand",
  ghost: "text-ink-muted hover:bg-surface hover:text-ink",
  danger: "bg-danger text-on-brand hover:opacity-90",
};

const SIZES: Record<Size, string> = {
  md: "min-h-11 px-4 text-base",
  lg: "min-h-14 px-6 text-lg",
};

export function buttonClass({ variant = "primary", size = "md", full = false }: StyleProps = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-[10px] font-bold transition-[color,background-color,border-color,filter]",
    "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand",
    "disabled:cursor-not-allowed disabled:border-[#e4dee2] disabled:bg-[#e4dee2] disabled:text-[#807980] disabled:filter-none",
    VARIANTS[variant],
    SIZES[size],
    full && "w-full",
  );
}

export function Button({
  variant,
  size,
  full,
  className,
  type = "button",
  ...props
}: StyleProps & ComponentProps<"button">) {
  return (
    <button type={type} className={cn(buttonClass({ variant, size, full }), className)} {...props} />
  );
}

/** 버튼처럼 생긴 링크 */
export function ButtonLink({
  variant,
  size,
  full,
  className,
  ...props
}: StyleProps & ComponentProps<typeof Link>) {
  return <Link className={cn(buttonClass({ variant, size, full }), className)} {...props} />;
}
