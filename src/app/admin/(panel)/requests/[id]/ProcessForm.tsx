"use client";

// 기관 요청 처리: 상태 + 보낼 강사 + 새 메모. 저장하면 같은 화면에서 "저장했어요"를 보여 주고, 기록이 아래에 쌓인다.
import { useActionState } from "react";
import { updateRequest, type ProcessState } from "../actions";
import { InstructorSelect } from "@/components/admin/InstructorSelect";
import { Button } from "@/components/ui/Button";
import { ChoiceGroup } from "@/components/ui/Choice";
import { Field, Textarea } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { SUBMISSION_STATUSES, type SubmissionStatus } from "@/lib/constants/options";
import type { InstructorChoice } from "@/lib/data/applications";

export default function ProcessForm({
  id,
  status,
  matchedInstructorId,
  wishedInstructorId,
  country,
  instructors,
}: {
  id: string;
  status: SubmissionStatus;
  matchedInstructorId: string | null;
  wishedInstructorId: string | null;
  country: string | null;
  instructors: InstructorChoice[];
}) {
  const [state, formAction, pending] = useActionState<ProcessState, FormData>(updateRequest, {});
  const values = state.values ?? { status, matched_instructor_id: matchedInstructorId ?? "", note: "" };
  const wished = instructors.find((i) => i.id === wishedInstructorId);

  return (
    <form key={state.attempt ?? 0} action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="id" value={id} />
      <h2 className="text-lg font-bold">처리</h2>
      <Field label="상태">
        <ChoiceGroup name="status" options={SUBMISSION_STATUSES} defaultValue={values.status} required legend="상태" />
      </Field>
      <Field
        label="보낼 강사"
        htmlFor="matched_instructor_id"
        hint={
          wished && !values.matched_instructor_id
            ? `기관이 고른 희망 강사는 ‘${wished.nickname}’이에요. 정해지면 골라 주세요.`
            : "이 기관에 실제로 보내기로 한 강사예요. 매칭 완료로 바꿀 때 같이 골라 주세요."
        }
      >
        <InstructorSelect
          id="matched_instructor_id"
          name="matched_instructor_id"
          defaultValue={values.matched_instructor_id}
          nationality={country}
          instructors={instructors}
          emptyLabel="아직 정하지 않음"
        />
      </Field>
      <Field label="새 메모" htmlFor="note" hint="통화 내용, 다음 연락 예정일 등. 저장하면 날짜와 함께 아래 기록에 쌓여요.">
        <Textarea id="note" name="note" rows={3} maxLength={2000} defaultValue={values.note} />
      </Field>

      {state.ok && <Notice>저장했어요.</Notice>}
      {state.error && <Notice tone="danger">{state.error}</Notice>}

      <Button type="submit" disabled={pending} className="sm:self-end sm:min-w-40">
        {pending ? "저장 중…" : "저장"}
      </Button>
    </form>
  );
}
