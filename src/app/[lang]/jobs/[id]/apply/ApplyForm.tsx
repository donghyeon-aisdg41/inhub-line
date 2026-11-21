"use client";

// 지원 폼: 이름, 전화번호, 국적, 한 줄 메시지, 개인정보 동의
import { useActionState } from "react";
import { applyToJob, type ApplyFormState } from "./actions";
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
  startedAt,
}: {
  jobId: string;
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

        <Field label={t.name} htmlFor="applicant_name" required hint={t.nameHint} error={e.applicant_name}>
          <Input
            id="applicant_name"
            name="applicant_name"
            defaultValue={v?.applicant_name}
            maxLength={50}
            autoComplete="name"
            aria-invalid={!!e.applicant_name}
          />
        </Field>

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

        <Field label={t.nationality} htmlFor="nationality" required error={e.nationality}>
          <Select id="nationality" name="nationality" defaultValue={v?.nationality ?? ""} aria-invalid={!!e.nationality}>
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
