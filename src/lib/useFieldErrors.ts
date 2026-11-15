"use client";

import { useState, type FormEvent } from "react";

/**
 * 서버가 돌려준 칸별 오류 중, 사용자가 그 뒤에 고치기 시작한 칸의 오류는 숨긴다.
 * attempt(저장 시도 횟수)가 바뀌면 다시 처음부터 센다.
 *   const { errors, onChange } = useFieldErrors(state.attempt ?? 0, state.fieldErrors);
 *   <form onChange={onChange}> ... {errors.title}
 */
export function useFieldErrors<K extends string>(attempt: number, fieldErrors: Partial<Record<K, string>> | undefined) {
  const [edited, setEdited] = useState<{ attempt: number; names: Set<string> }>({ attempt: 0, names: new Set() });
  const editedNames = edited.attempt === attempt ? edited.names : new Set<string>();

  const errors = Object.fromEntries(
    Object.entries(fieldErrors ?? {}).filter(([name]) => !editedNames.has(name)),
  ) as Partial<Record<K, string>>;

  function onChange(event: FormEvent<HTMLFormElement>) {
    const target = event.target as EventTarget;
    const name = "name" in target && typeof target.name === "string" ? target.name : "";
    if (!name) return;
    setEdited((prev) => {
      const names = new Set(prev.attempt === attempt ? prev.names : []);
      names.add(name);
      return { attempt, names };
    });
  }

  return { errors, onChange };
}
