"use client";

// 강의 요청 폼: 기관명, 담당자, 연락처(+ 이메일, 추가 요청) + 개인정보 동의. 질문 답변과 고른 강사는 숨김 칸으로 함께 보낸다.
import { useActionState } from "react";
import { submitRequest, type RequestFormState } from "./actions";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Choice";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { SpamGuard } from "@/components/ui/SpamGuard";
import { useI18n } from "@/i18n/client";
import Link from "@/i18n/Link";
import { useFieldErrors } from "@/lib/useFieldErrors";

export default function RequestForm({
  answersQuery,
  instructorId,
  startedAt,
}: {
  answersQuery: string;
  instructorId: string | null;
  /** 서버가 폼을 만든 시각 (스팸 방지용) */
  startedAt: number;
}) {
  const { locale, m } = useI18n();
  const t = m.request.form;
  const [state, formAction, pending] = useActionState<RequestFormState, FormData>(submitRequest, {});
  const v = state.values;
  const attempt = state.attempt ?? 0;
  const { errors: e, onChange } = useFieldErrors(attempt, state.fieldErrors);

  return (
    <form action={formAction} onChange={onChange} className="relative" noValidate>
      <input type="hidden" name="lang" value={locale} />
      <input type="hidden" name="answers" value={answersQuery} />
      {instructorId && <input type="hidden" name="instructor_id" value={instructorId} />}
      <SpamGuard startedAt={startedAt} />

      {/* 제출할 때마다 key 가 바뀌어서 입력칸이 서버가 돌려준 값으로 다시 채워진다 */}
      <div key={attempt} className="flex flex-col gap-6">
        {state.error && <Notice tone="danger">{state.error}</Notice>}

        <Field label={t.orgName} htmlFor="org_name" required hint={t.orgHint} error={e.org_name}>
          <Input id="org_name" name="org_name" defaultValue={v?.org_name} maxLength={100} autoComplete="organization" aria-invalid={!!e.org_name} />
        </Field>

        <Field label={t.contactName} htmlFor="contact_name" required error={e.contact_name}>
          <Input id="contact_name" name="contact_name" defaultValue={v?.contact_name} maxLength={50} autoComplete="name" aria-invalid={!!e.contact_name} />
        </Field>

        <Field label={t.phone} htmlFor="contact_phone" required hint={t.phoneHint} error={e.contact_phone}>
          <Input
            id="contact_phone"
            name="contact_phone"
            type="tel"
            inputMode="tel"
            defaultValue={v?.contact_phone}
            placeholder="010-1234-5678"
            autoComplete="tel"
            aria-invalid={!!e.contact_phone}
          />
        </Field>

        <Field label={t.email} htmlFor="contact_email" error={e.contact_email}>
          <Input id="contact_email" name="contact_email" type="email" defaultValue={v?.contact_email} autoComplete="email" aria-invalid={!!e.contact_email} />
        </Field>

        <Field label={t.message} htmlFor="message" hint={t.messageHint} error={e.message}>
          <Textarea id="message" name="message" rows={4} maxLength={2000} defaultValue={v?.message} />
        </Field>

        <div className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4">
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
