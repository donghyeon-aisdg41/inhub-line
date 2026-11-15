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

  return (
    <fieldset>
      {legend && <legend className="sr-only">{legend}</legend>}
      <div className={cn("grid gap-2", grid)}>
        {options.map((option) => (
          <label key={option.value} className="block cursor-pointer">
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              value={option.value}
              defaultChecked={selected.has(option.value)}
              // 단일선택만 브라우저 필수 검사를 쓴다 (복수선택 필수는 서버에서 검사)
              required={!multiple && required}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex min-h-12 items-center justify-center rounded-xl border-2 border-line bg-surface px-3 py-2",
                "text-center text-base font-medium transition-colors",
                "peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:font-bold peer-checked:text-brand-strong",
                "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand",
              )}
            >
              {option.label}
            </span>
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
