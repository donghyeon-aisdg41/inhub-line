"use client";

// 지원자 처리: 상태 변경 + 강사 프로필 연결 + 관리자 메모. 저장하면 같은 화면에서 "저장했어요"를 보여 준다.
import Link from "next/link";
import { useActionState } from "react";
import { updateApplication, type ApplicationProcessState } from "../actions";
import { Button } from "@/components/ui/Button";
import { ChoiceGroup } from "@/components/ui/Choice";
import { Field, Select, Textarea } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { COUNTRIES, SUBMISSION_STATUSES, labelOf, type SubmissionStatus } from "@/lib/constants/options";

type InstructorChoice = { id: string; nickname: string; nationality: string; is_public: boolean };

export default function ProcessForm({
  id,
  status,
  adminMemo,
  instructorId,
  applicantNationality,
  instructors,
}: {
  id: string;
  status: SubmissionStatus;
  adminMemo: string | null;
  instructorId: string | null;
  applicantNationality: string | null;
  instructors: InstructorChoice[];
}) {
  const [state, formAction, pending] = useActionState<ApplicationProcessState, FormData>(updateApplication, {});
  const values = state.values ?? { status, admin_memo: adminMemo ?? "", instructor_id: instructorId ?? "" };
  const sameCountry = instructors.filter((i) => i.nationality === applicantNationality);
  const others = instructors.filter((i) => i.nationality !== applicantNationality);

  const optionLabel = (i: InstructorChoice) =>
    `${i.nickname} (${labelOf(COUNTRIES, i.nationality)}${i.is_public ? "" : ", 비공개"})`;

  return (
    <form key={state.attempt ?? 0} action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="id" value={id} />
      <h2 className="text-lg font-bold">처리</h2>

      <Field label="상태">
        <ChoiceGroup name="status" options={SUBMISSION_STATUSES} defaultValue={values.status} required legend="상태" />
      </Field>

      <Field
        label="강사 프로필 연결"
        htmlFor="instructor_id"
        hint={
          <>
            이 지원자의 강사 프로필을 골라 주세요. 국적이 같은 강사가 위에 있어요. 프로필이 없으면{" "}
            <Link href="/admin/instructors/new" className="font-bold text-ink underline">
              새로 만들고
            </Link>{" "}
            돌아와서 연결하세요.
          </>
        }
      >
        <Select id="instructor_id" name="instructor_id" defaultValue={values.instructor_id}>
          <option value="">연결 안 함</option>
          {sameCountry.length > 0 && (
            <optgroup label="같은 국적">
              {sameCountry.map((i) => (
                <option key={i.id} value={i.id}>
                  {optionLabel(i)}
                </option>
              ))}
            </optgroup>
          )}
          {others.length > 0 && (
            <optgroup label={sameCountry.length > 0 ? "다른 국적" : "전체 강사"}>
              {others.map((i) => (
                <option key={i.id} value={i.id}>
                  {optionLabel(i)}
                </option>
              ))}
            </optgroup>
          )}
        </Select>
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
