"use client";

// 일자리 공고 작성·수정 폼
// 항목: 제목, 분야, 국가, 대상, 일시, 지역·장소, 보수, 마감일, 모집 인원, 상세 설명
import Link from "next/link";
import { useActionState } from "react";
import { saveJob, type JobFormState, type JobState, type JobValues } from "./actions";
import { buttonClass, Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ChoiceGroup } from "@/components/ui/Choice";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { COUNTRIES, FIELDS, REGIONS, TARGETS } from "@/lib/constants/options";
import { useFieldErrors } from "@/lib/useFieldErrors";
import type { JobPost } from "@/types/database";

/** 공고 상태 선택지 (하나만 고른다) */
const JOB_STATE_OPTIONS = [
  { value: "draft", label: "작성 중 (게시판에 안 보임)" },
  { value: "open", label: "모집 중" },
  { value: "closed", label: "마감 (더 이상 지원 안 받음)" },
] as const satisfies readonly { value: JobState; label: string }[];

const stateOf = (job: JobPost): JobState => (!job.is_public ? "draft" : job.is_closed ? "closed" : "open");

function toValues(job?: JobPost | null, prefill?: Partial<JobValues>): JobValues {
  if (!job && prefill) return { ...toValues(), ...prefill };
  return {
    title: job?.title ?? "",
    fields: job?.fields ?? [],
    country: job?.country ?? "",
    targets: job?.targets ?? [],
    event_date: job?.event_date ?? "",
    event_time: job?.event_time ?? "",
    region: job?.region ?? "",
    place: job?.place ?? "",
    pay: job?.pay ?? "",
    deadline: job?.deadline ?? "",
    headcount: job?.headcount?.toString() ?? "",
    description: job?.description ?? "",
    state: job ? stateOf(job) : "open",
    request_id: job?.request_id ?? "",
  };
}

export default function JobForm({
  job,
  prefill,
  requestLabel,
}: {
  job?: JobPost | null;
  /** 새 공고를 기관 요청 내용으로 시작할 때 채울 값 */
  prefill?: Partial<JobValues>;
  /** 연결된 기관 요청 이름 (안내 문구용) */
  requestLabel?: string;
}) {
  const [state, formAction, pending] = useActionState<JobFormState, FormData>(saveJob, {});
  const v = state.values ?? toValues(job, prefill);
  const attempt = state.attempt ?? 0;
  const { errors: e, onChange } = useFieldErrors(attempt, state.fieldErrors);

  return (
    <form key={attempt} action={formAction} onChange={onChange} className="flex flex-col gap-6">
      {job && <input type="hidden" name="id" value={job.id} />}
      {v.request_id && <input type="hidden" name="request_id" value={v.request_id} />}
      {requestLabel && (
        <p className="rounded-xl bg-brand-soft px-4 py-3 text-sm text-ink">
          ‘{requestLabel}’ 기관 요청과 연결된 공고예요. 기관 이름·연락처는 강사에게 보이지 않아요.
        </p>
      )}

      <Card className="flex flex-col gap-6">
        <h2 className="text-lg font-bold">공고 내용</h2>

        <Field
          label="공고 제목"
          htmlFor="title"
          required
          hint="강사가 한눈에 알 수 있게 써 주세요. 예) 초등학교 베트남 문화 체험수업 강사 모집"
          error={e.title}
        >
          <Input id="title" name="title" defaultValue={v.title} maxLength={100} aria-invalid={!!e.title} />
        </Field>

        <Field label="수업 분야" required error={e.fields}>
          <ChoiceGroup name="fields" options={FIELDS} multiple defaultValue={v.fields} legend="수업 분야" />
        </Field>

        <Field label="국가" htmlFor="country" hint="특정 나라 강사를 찾을 때만 골라 주세요." error={e.country}>
          <Select id="country" name="country" defaultValue={v.country}>
            <option value="">국가 무관</option>
            {COUNTRIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="대상">
          <ChoiceGroup name="targets" options={TARGETS} multiple defaultValue={v.targets} legend="대상" />
        </Field>

        <Field label="상세 설명" htmlFor="description" hint="수업 내용, 준비물, 필요한 경험 등을 쉬운 말로 적어 주세요.">
          <Textarea id="description" name="description" rows={6} defaultValue={v.description} />
        </Field>
      </Card>

      <Card className="flex flex-col gap-6">
        <h2 className="text-lg font-bold">일시·장소</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="수업 날짜" htmlFor="event_date" hint="미정이면 비워 두세요." error={e.event_date}>
            <Input id="event_date" name="event_date" type="date" defaultValue={v.event_date} />
          </Field>
          <Field label="수업 시간" htmlFor="event_time" hint="예) 14:00~15:30">
            <Input id="event_time" name="event_time" defaultValue={v.event_time} maxLength={50} />
          </Field>
        </div>
        <Field label="지역" htmlFor="region" error={e.region}>
          <Select id="region" name="region" defaultValue={v.region}>
            <option value="">골라 주세요</option>
            {REGIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="장소" htmlFor="place" hint="시·도는 빼고 적어도 돼요. 위에서 고른 지역이 앞에 붙어요. 예) 마포구 ○○초등학교 3학년 교실"
          error={e.place}>
          <Input id="place" name="place" defaultValue={v.place} maxLength={200} />
        </Field>
      </Card>

      <Card className="flex flex-col gap-6">
        <h2 className="text-lg font-bold">모집 조건</h2>
        <Field label="보수" htmlFor="pay" hint="예) 회당 15만 원 (교통비 포함)">
          <Input id="pay" name="pay" defaultValue={v.pay} maxLength={100} />
        </Field>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="마감일" htmlFor="deadline" hint="이날까지 지원할 수 있어요." error={e.deadline}>
            <Input id="deadline" name="deadline" type="date" defaultValue={v.deadline} aria-invalid={!!e.deadline} />
          </Field>
          <Field label="모집 인원" htmlFor="headcount" error={e.headcount}>
            <Input
              id="headcount"
              name="headcount"
              type="number"
              inputMode="numeric"
              min={1}
              max={999}
              defaultValue={v.headcount}
              aria-invalid={!!e.headcount}
            />
          </Field>
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <Field label="공고 상태" hint="마감일이 지나면 '모집 중'이어도 자동으로 지원이 막혀요.">
          <ChoiceGroup name="state" options={JOB_STATE_OPTIONS} defaultValue={v.state} columns={1} required legend="공고 상태" />
        </Field>
      </Card>

      {state.error && (
        <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger" role="alert">
          {state.error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href="/admin/jobs" className={buttonClass({ variant: "ghost" })}>
          취소
        </Link>
        <Button type="submit" disabled={pending} className="sm:min-w-40">
          {pending ? "저장 중…" : "저장"}
        </Button>
      </div>
    </form>
  );
}
