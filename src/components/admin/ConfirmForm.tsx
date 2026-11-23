"use client";

// 누르기 전에 한 번 더 묻는 버튼 (삭제·보관 같은 일). 관리자 화면 공용.
import type { ReactNode } from "react";

export function ConfirmForm({
  action,
  message,
  fields,
  children,
  className = "text-sm font-medium text-danger hover:underline",
}: {
  action: (formData: FormData) => void | Promise<void>;
  /** 확인 창에 보일 문구 */
  message: string;
  /** 함께 보낼 숨은 값 (예: { id }) */
  fields: Record<string, string>;
  children: ReactNode;
  className?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!confirm(message)) event.preventDefault();
      }}
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button type="submit" className={className}>
        {children}
      </button>
    </form>
  );
}
