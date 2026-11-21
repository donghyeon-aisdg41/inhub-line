"use client";

import { useActionState } from "react";
import { changePassword, type PasswordState } from "./actions";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";

export default function PasswordForm() {
  const [state, formAction, pending] = useActionState<PasswordState, FormData>(changePassword, {});

  return (
    <form key={state.attempt ?? 0} action={formAction} className="flex flex-col gap-5">
      <Field label="현재 비밀번호" htmlFor="current">
        <Input id="current" name="current" type="password" autoComplete="current-password" required />
      </Field>
      <Field label="새 비밀번호" htmlFor="next" hint="영문과 숫자를 섞어 8자 이상">
        <Input id="next" name="next" type="password" autoComplete="new-password" minLength={8} required />
      </Field>
      <Field label="새 비밀번호 확인" htmlFor="confirm">
        <Input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
      </Field>

      {state.ok && <Notice>비밀번호가 변경되었어요. 다음 로그인부터 새 비밀번호를 사용해 주세요.</Notice>}
      {state.error && <Notice tone="danger">{state.error}</Notice>}

      <Button type="submit" disabled={pending} className="sm:self-end sm:min-w-40">
        {pending ? "변경 중…" : "비밀번호 변경"}
      </Button>
    </form>
  );
}
