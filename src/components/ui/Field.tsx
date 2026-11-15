import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const CONTROL =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-base text-ink placeholder:text-ink-muted/70 " +
  "focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 " +
  "aria-invalid:border-danger aria-invalid:ring-danger/20";

/** 입력칸 묶음: 제목(label) + 설명(hint) + 오류 문구(error) */
export function Field({
  label,
  htmlFor,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-base font-bold">
        {label}
        {required && <span className="ml-1 text-danger" aria-hidden>*</span>}
      </label>
      {hint && <p className="-mt-1 text-sm text-ink-muted">{hint}</p>}
      {children}
      {error && (
        <p className="text-sm font-medium text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(CONTROL, className)} {...props} />;
}

export function Textarea({ className, rows = 4, ...props }: ComponentProps<"textarea">) {
  return <textarea rows={rows} className={cn(CONTROL, "resize-y", className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(CONTROL, "appearance-auto", className)} {...props} />;
}
