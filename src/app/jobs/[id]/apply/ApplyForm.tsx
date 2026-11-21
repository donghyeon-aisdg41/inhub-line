"use client";

// 지원 폼: 이름, 전화번호, 국적, 한 줄 메시지, 개인정보 동의
import Link from "next/link";
import { useActionState } from "react";
import { applyToJob, type ApplyFormState } from "./actions";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Choice";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { SpamGuard } from "@/components/ui/SpamGuard";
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
  const [state, formAction, pending] = useActionState<ApplyFormState, FormData>(applyToJob, {});
  const v = state.values;
  const attempt = state.attempt ?? 0;
  const { errors: e, onChange } = useFieldErrors(attempt, state.fieldErrors);

  return (
    <form action={formAction} onChange={onChange} className="relative" noValidate>
      <input type="hidden" name="job_post_id" value={jobId} />
      <SpamGuard startedAt={startedAt} />

      {/* 제출할 때마다 key 가 바뀌어서 입력칸이 서버가 돌려준 값으로 다시 채워진다 */}
      <div key={attempt} className="flex flex-col gap-6">
        {state.error && <Notice tone="danger">{state.error}</Notice>}

        <Field label="이름" htmlFor="applicant_name" required hint="한국에서 쓰는 이름이나 닉네임도 괜찮아요." error={e.applicant_name}>
          <Input
            id="applicant_name"
            name="applicant_name"
            defaultValue={v?.applicant_name}
            maxLength={50}
            autoComplete="name"
            aria-invalid={!!e.applicant_name}
          />
        </Field>

        <Field label="전화번호" htmlFor="applicant_phone" required hint="아시안허브가 이 번호로 연락드려요." error={e.applicant_phone}>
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

        <Field label="국적" htmlFor="nationality" required error={e.nationality}>
          <Select id="nationality" name="nationality" defaultValue={v?.nationality ?? ""} aria-invalid={!!e.nationality}>
            <option value="" disabled>
              나라를 골라 주세요
            </option>
            {COUNTRIES.map((country) => (
              <option key={country.value} value={country.value}>
                {country.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="하고 싶은 말" htmlFor="message" hint="쓰지 않아도 괜찮아요. 예) 아이들과 수업한 경험이 많아요." error={e.message}>
          <Textarea id="message" name="message" rows={3} maxLength={500} defaultValue={v?.message} aria-invalid={!!e.message} />
        </Field>

        <div className="flex flex-col gap-2 rounded-2xl bg-surface p-4">
          <Checkbox
            name="privacy_agreed"
            defaultChecked={v?.privacy_agreed}
            aria-invalid={!!e.privacy_agreed}
            label={
              <>
                <span className="font-bold">개인정보 수집에 동의해요 (필수)</span>
                <span className="mt-1 block text-sm text-ink-muted">
                  이름, 전화번호, 국적을 지원 연락을 위해서만 써요.{" "}
                  <Link href="/privacy" target="_blank" className="underline">
                    자세히 보기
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
          {pending ? "보내는 중…" : "지원하기"}
        </Button>
      </div>
    </form>
  );
}
