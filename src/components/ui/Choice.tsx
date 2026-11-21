import type { ComponentProps, ReactNode } from "react";
import type { Option } from "@/lib/constants/options";
import { cn } from "@/lib/cn";

/**
 * 선택지 묶음 (단일선택 = 라디오, 복수선택 = 체크박스)
 * options 에는 src/lib/constants/options.ts 의 상수를 그대로 넘긴다.
 * 자바스크립트 없이도 동작하는 기본 input 이라 폼 제출(FormData)에 그대로 담긴다.
 *   단일: formData.get(name) / 복수: formData.getAll(name)
 */
export function ChoiceGroup({
  name,
  options,
  multiple = false,
  defaultValue,
  required,
  columns = 2,
  legend,
}: {
  name: string;
  options: readonly Option[];
  multiple?: boolean;
  defaultValue?: string | readonly string[] | null;
  required?: boolean;
  /** 한 줄에 몇 개씩 (휴대폰 기준) */
  columns?: 1 | 2 | 3;
  /** 화면 읽기 프로그램용 묶음 제목 (Field 안에서 쓰면 생략 가능) */
  legend?: string;
}) {
  const selected = new Set(
    defaultValue == null ? [] : typeof defaultValue === "string" ? [defaultValue] : defaultValue,
  );
  const grid = { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3" }[columns];

  const compact = columns === 3;

  return (
    <fieldset>
      {legend && <legend className="sr-only">{legend}</legend>}
      <div className={cn("grid", compact ? "gap-1.5" : "gap-2.5", grid)}>
        {options.map((option) => (
          // 디자인: 왼쪽에 네모(복수)·동그라미(단일) 표시, 고르면 구역 색으로 채워짐
          <label
            key={option.value}
            className={cn(
              "group flex cursor-pointer items-center rounded-[10px] border border-line bg-surface text-ink transition-colors",
              compact ? "min-h-12 gap-2 px-2.5 text-sm" : "min-h-[54px] gap-3 px-4 text-[15px]",
              "hover:border-ink-muted",
              "has-checked:border-2 has-checked:border-brand has-checked:bg-brand-soft has-checked:font-bold has-checked:text-brand",
              compact ? "has-checked:px-[9px]" : "has-checked:px-[15px]",
              "has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-brand",
            )}
          >
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              value={option.value}
              defaultChecked={selected.has(option.value)}
              // 단일선택만 브라우저 필수 검사를 쓴다 (복수선택 필수는 서버에서 검사)
              required={!multiple && required}
              className="sr-only"
            />
            <span
              aria-hidden
              className={cn(
                "flex shrink-0 items-center justify-center border-2 border-[#747474] bg-surface text-on-brand",
                compact ? "size-4" : "size-5",
                multiple ? "rounded-[5px]" : "rounded-full",
                "group-has-checked:border-brand group-has-checked:bg-brand",
              )}
            >
              <svg viewBox="0 0 12 12" className="hidden size-3 group-has-checked:block" fill="none" stroke="currentColor" strokeWidth="2.2">
                {multiple ? <path d="M2.5 6.2 5 8.6l4.6-5" /> : <circle cx="6" cy="6" r="1.6" fill="currentColor" stroke="none" />}
              </svg>
            </span>
            <span className="min-w-0 leading-snug break-keep">{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** 체크박스 하나 (개인정보 동의, '아직 미정' 등) */
export function Checkbox({
  label,
  className,
  ...props
}: { label: ReactNode } & Omit<ComponentProps<"input">, "type">) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-3 text-base", className)}>
      <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-brand" {...props} />
      <span>{label}</span>
    </label>
  );
}
