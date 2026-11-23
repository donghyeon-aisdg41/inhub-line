"use client";

// 지원 폼: 이름(강사 프로필 고르기 또는 직접 쓰기), 전화번호, 국적, 한 줄 메시지, 개인정보 동의
import { useActionState, useRef, useState } from "react";
import { applyToJob, type ApplyFormState, type ApplyValues } from "./actions";
import { NOT_IN_LIST, type InstructorChoice } from "./choices";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Choice";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { SpamGuard } from "@/components/ui/SpamGuard";
import { useI18n } from "@/i18n/client";
import Link from "@/i18n/Link";
import { COUNTRIES } from "@/lib/constants/options";
import { useFieldErrors } from "@/lib/useFieldErrors";

export default function ApplyForm({
  jobId,
  instructors,
  startedAt,
}: {
  jobId: string;
  /** 이름 선택칸에 보여 줄 공개 강사 프로필 */
  instructors: InstructorChoice[];
  /** 서버가 폼을 만든 시각 (스팸 방지용). 자바스크립트가 늦게 떠도 값이 들어가게 서버에서 넘긴다. */
  startedAt: number;
}) {
  const { locale, m } = useI18n();
  const t = m.jobs.apply.form;
  const [state, formAction, pending] = useActionState<ApplyFormState, FormData>(applyToJob, {});
  const v = state.values;
  const attempt = state.attempt ?? 0;
  const { errors: e, onChange } = useFieldErrors(attempt, state.fieldErrors);

  return (
    <form action={formAction} onChange={onChange} className="relative" noValidate>
      <input type="hidden" name="lang" value={locale} />
      <input type="hidden" name="job_post_id" value={jobId} />
      <SpamGuard startedAt={startedAt} />

      {/* 제출할 때마다 key 가 바뀌어서 입력칸이 서버가 돌려준 값으로 다시 채워진다 */}
      <div key={attempt} className="flex flex-col gap-6">
        {state.error && <Notice tone="danger">{state.error}</Notice>}

        {/* 이름과 국적: 강사 프로필을 고르면 국적이 자동으로 채워진다 */}
        <NameAndNationality instructors={instructors} values={v} errors={e} />

        <Field label={t.phone} htmlFor="applicant_phone" required hint={t.phoneHint} error={e.applicant_phone}>
          <Input
            id="applicant_phone"
            name="applicant_phone"
            type="tel"
            inputMode="numeric"
            placeholder="010-1234-5678"
            defaultValue={v?.applicant_phone}
            autoComplete="tel"
            aria-invalid={!!e.applicant_phone}
          />
        </Field>

        <Field label={t.message} htmlFor="message" hint={t.messageHint} error={e.message}>
          <Textarea id="message" name="message" rows={3} maxLength={500} defaultValue={v?.message} aria-invalid={!!e.message} />
        </Field>

        <div className="flex flex-col gap-2 rounded-2xl bg-surface p-4">
          <Checkbox
            name="privacy_agreed"
            defaultChecked={v?.privacy_agreed}
            aria-invalid={!!e.privacy_agreed}
            label={
              <>
                <span className="font-bold">{t.privacyAgree}</span>
                <span className="mt-1 block text-sm text-ink-muted">
                  {t.privacyDetail}{" "}
                  <Link href="/privacy" target="_blank" className="underline">
                    {t.privacyLink}
                  </Link>
                </span>
              </>
            }
          />
          {e.privacy_agreed && (
            <p className="text-sm font-medium text-danger" role="alert">
              {e.privacy_agreed}
            </p>
          )}
        </div>

        <Button type="submit" size="lg" full disabled={pending}>
          {pending ? t.sending : t.submit}
        </Button>
      </div>
    </form>
  );
}

function NameAndNationality({
  instructors,
  values,
  errors: e,
}: {
  instructors: InstructorChoice[];
  values?: ApplyValues;
  errors: Partial<Record<keyof ApplyValues, string>>;
}) {
  const { m } = useI18n();
  const t = m.jobs.apply.form;
  // 이름은 강사 프로필 목록에서만 고른다. 목록을 못 불러왔을 때(0명)만 폼이 막히지 않게 이름을 직접 쓰게 한다
  const initialChoice = values?.instructor_id || (instructors.length === 0 ? NOT_IN_LIST : "");
  const [choice, setChoice] = useState(initialChoice);
  const nationalityRef = useRef<HTMLSelectElement>(null);

  // 선택칸은 defaultValue 로 둔다: 제출 뒤 React 가 폼을 되돌릴 때 방금 고른 값으로 돌아가게 (value 로 묶으면 첫 항목으로 바뀜)
  const pick = (id: string) => {
    setChoice(id);
    const picked = instructors.find((i) => i.id === id);
    if (picked && nationalityRef.current) nationalityRef.current.value = picked.nationality; // 국적 자동으로 채우기
  };

  return (
    <>
      {instructors.length === 0 && <input type="hidden" name="instructor_id" value={NOT_IN_LIST} />}
      {instructors.length > 0 && (
        <Field label={t.name} htmlFor="instructor_id" required hint={t.pickHint} error={e.instructor_id}>
          <Select
            id="instructor_id"
            name="instructor_id"
            defaultValue={initialChoice}
            onChange={(event) => pick(event.target.value)}
            aria-invalid={!!e.instructor_id}
          >
            <option value="" disabled>
              {t.pickPlaceholder}
            </option>
            {instructors.map((i) => (
              <option key={i.id} value={i.id}>
                {i.nickname} ({m.options.countries[i.nationality as keyof typeof m.options.countries] ?? i.nationality})
              </option>
            ))}
          </Select>
        </Field>
      )}

      {choice === NOT_IN_LIST && (
        <Field label={t.name} htmlFor="applicant_name" required hint={t.nameHint} error={e.applicant_name}>
          <Input
            id="applicant_name"
            name="applicant_name"
            defaultValue={values?.applicant_name}
            maxLength={50}
            autoComplete="name"
            aria-invalid={!!e.applicant_name}
          />
        </Field>
      )}

      <Field label={t.nationality} htmlFor="nationality" required error={e.nationality}>
        <Select
          id="nationality"
          name="nationality"
          ref={nationalityRef}
          defaultValue={values?.nationality ?? ""}
          aria-invalid={!!e.nationality}
        >
          <option value="" disabled>
            {t.nationalityPlaceholder}
          </option>
          {COUNTRIES.map((country) => (
            <option key={country.value} value={country.value}>
              {m.options.countries[country.value]}
            </option>
          ))}
        </Select>
      </Field>
    </>
  );
}
