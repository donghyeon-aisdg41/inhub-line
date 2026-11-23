"use client";

// 강사 지원 처리: 상태 + 강사 프로필 연결 + 새 메모. 저장하면 같은 화면에서 결과를 보여 주고, 기록이 아래에 쌓인다.
import Link from "next/link";
import { useActionState } from "react";
import { updateApplication, type ApplicationProcessState } from "../actions";
import { InstructorSelect } from "@/components/admin/InstructorSelect";
import { Button } from "@/components/ui/Button";
import { ChoiceGroup, Checkbox } from "@/components/ui/Choice";
import { Field, Textarea } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { SUBMISSION_STATUSES, type SubmissionStatus } from "@/lib/constants/options";
import type { InstructorChoice } from "@/lib/data/applications";

export default function ProcessForm({
  id,
  status,
  instructorId,
  applicantNationality,
  instructors,
  jobOpen,
  fromRequest,
}: {
  id: string;
  status: SubmissionStatus;
  instructorId: string | null;
  applicantNationality: string | null;
  instructors: InstructorChoice[];
  /** 지원한 공고가 아직 모집 중인지 */
  jobOpen: boolean;
  /** 지원한 공고가 기관 요청에서 나왔는지 */
  fromRequest: boolean;
}) {
  const [state, formAction, pending] = useActionState<ApplicationProcessState, FormData>(updateApplication, {});
  const values = state.values ?? { status, instructor_id: instructorId ?? "", note: "" };

  return (
    <form key={state.attempt ?? 0} action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="id" value={id} />
      <h2 className="text-lg font-bold">처리</h2>

      <Field
        label="상태"
        hint={fromRequest ? "매칭 완료로 바꾸면, 이 공고가 나온 기관 요청도 자동으로 매칭 완료가 돼요." : undefined}
      >
        <ChoiceGroup name="status" options={SUBMISSION_STATUSES} defaultValue={values.status} required legend="상태" />
      </Field>

      {jobOpen && (
        <Checkbox
          name="close_job"
          label={
            <>
              <span className="font-bold">매칭 완료면 이 공고도 마감하기</span>
              <span className="block text-sm text-ink-muted">더 뽑을 사람이 없을 때 체크하세요.</span>
            </>
          }
        />
      )}

      <Field
        label="강사 프로필 연결"
        htmlFor="instructor_id"
        hint={
          <>
            이 지원자의 강사 프로필을 골라 주세요. 국적이 같은 강사가 위에 있어요. 프로필이 없으면{" "}
            <Link href={`/admin/instructors/new?application=${id}`} className="font-bold text-ink underline">
              이 지원자로 새 프로필 만들기
            </Link>
            를 누르세요. 이름과 국적이 채워지고, 만들면 바로 연결돼요.
          </>
        }
      >
        <InstructorSelect
          id="instructor_id"
          name="instructor_id"
          defaultValue={values.instructor_id}
          nationality={applicantNationality}
          instructors={instructors}
          emptyLabel="연결 안 함"
        />
      </Field>

      <Field label="새 메모" htmlFor="note" hint="통화 내용, 다음 연락 예정일 등. 저장하면 날짜와 함께 아래 기록에 쌓여요.">
        <Textarea id="note" name="note" rows={3} maxLength={2000} defaultValue={values.note} />
      </Field>

      {state.ok && (
        <Notice>
          저장했어요.
          {state.done?.map((d) => (
            <span key={d} className="block">
              {d}
            </span>
          ))}
        </Notice>
      )}
      {state.error && <Notice tone="danger">{state.error}</Notice>}

      <Button type="submit" disabled={pending} className="sm:self-end sm:min-w-40">
        {pending ? "저장 중…" : "저장"}
      </Button>
    </form>
  );
}
