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
      <Field label="지금 비밀번호" htmlFor="current">
        <Input id="current" name="current" type="password" autoComplete="current-password" required />
      </Field>
      <Field label="새 비밀번호" htmlFor="next" hint="8자 이상, 숫자와 글자를 섞어 주세요.">
        <Input id="next" name="next" type="password" autoComplete="new-password" minLength={8} required />
      </Field>
      <Field label="새 비밀번호 한 번 더" htmlFor="confirm">
        <Input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
      </Field>

      {state.ok && <Notice>비밀번호를 바꿨어요. 다음 로그인부터 새 비밀번호를 쓰세요.</Notice>}
      {state.error && <Notice tone="danger">{state.error}</Notice>}

      <Button type="submit" disabled={pending} className="sm:self-end sm:min-w-40">
        {pending ? "바꾸는 중…" : "비밀번호 바꾸기"}
      </Button>
    </form>
  );
}
