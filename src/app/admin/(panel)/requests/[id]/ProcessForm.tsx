"use client";

// 강의 요청 처리: 상태 변경 + 관리자 메모. 저장하면 같은 화면에서 "저장했어요"를 보여 준다.
import { useActionState } from "react";
import { updateRequest, type ProcessState } from "../actions";
import { Button } from "@/components/ui/Button";
import { ChoiceGroup } from "@/components/ui/Choice";
import { Field, Textarea } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { SUBMISSION_STATUSES, type SubmissionStatus } from "@/lib/constants/options";

export default function ProcessForm({
  id,
  status,
  adminMemo,
}: {
  id: string;
  status: SubmissionStatus;
  adminMemo: string | null;
}) {
  const [state, formAction, pending] = useActionState<ProcessState, FormData>(updateRequest, {});
  const values = state.values ?? { status, admin_memo: adminMemo ?? "" };

  return (
    <form key={state.attempt ?? 0} action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="id" value={id} />
      <h2 className="text-lg font-bold">처리</h2>
      <Field label="상태">
        <ChoiceGroup name="status" options={SUBMISSION_STATUSES} defaultValue={values.status} required legend="상태" />
      </Field>
      <Field label="관리자 메모" htmlFor="admin_memo" hint="통화 내용, 다음 연락 예정일 등. 관리자만 볼 수 있어요.">
        <Textarea id="admin_memo" name="admin_memo" rows={5} maxLength={2000} defaultValue={values.admin_memo} />
      </Field>

      {state.ok && <Notice>저장했어요.</Notice>}
      {state.error && <Notice tone="danger">{state.error}</Notice>}

      <Button type="submit" disabled={pending} className="sm:self-end sm:min-w-40">
        {pending ? "저장 중…" : "저장"}
      </Button>
    </form>
  );
}
