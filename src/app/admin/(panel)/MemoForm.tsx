"use client";

// 관리자 메모만 따로 저장하는 칸 (상태는 StatusButtons 에서 바로 저장된다)
import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Textarea } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";

export type MemoState = { attempt?: number; ok?: boolean; error?: string; memo?: string };

export default function MemoForm({
  id,
  memo,
  action,
}: {
  id: string;
  memo: string | null;
  action: (prev: MemoState, formData: FormData) => Promise<MemoState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form key={state.attempt ?? 0} action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={id} />
      <Field label="관리자 메모" htmlFor="admin_memo" hint="통화 내용, 다음 연락 예정일 등. 관리자만 볼 수 있어요.">
        <Textarea id="admin_memo" name="admin_memo" rows={4} maxLength={2000} defaultValue={state.memo ?? memo ?? ""} />
      </Field>
      {state.ok && <Notice>메모를 저장했어요.</Notice>}
      {state.error && <Notice tone="danger">{state.error}</Notice>}
      <Button type="submit" variant="secondary" disabled={pending} className="sm:self-end sm:min-w-40">
        {pending ? "저장 중…" : "메모 저장"}
      </Button>
    </form>
  );
}
