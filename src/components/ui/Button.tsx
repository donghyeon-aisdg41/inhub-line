import Link from "next/link";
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
  primary: "bg-brand text-white hover:bg-brand-strong",
  secondary: "border-2 border-brand bg-surface text-brand hover:bg-brand-soft",
  ghost: "text-ink hover:bg-canvas",
  danger: "bg-danger text-white hover:opacity-90",
};

const SIZES: Record<Size, string> = {
  md: "min-h-11 px-4 text-base",
  lg: "min-h-14 px-6 text-lg",
};

export function buttonClass({ variant = "primary", size = "md", full = false }: StyleProps = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-colors",
    "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand",
    "disabled:cursor-not-allowed disabled:opacity-50",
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
