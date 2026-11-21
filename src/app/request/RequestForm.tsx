"use client";

// 강의 요청 폼: 기관명, 담당자, 연락처(+ 이메일, 추가 요청) + 개인정보 동의. 질문 답변과 고른 강사는 숨김 칸으로 함께 보낸다.
import Link from "next/link";
import { useActionState } from "react";
import { submitRequest, type RequestFormState } from "./actions";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Choice";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { SpamGuard } from "@/components/ui/SpamGuard";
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
  const [state, formAction, pending] = useActionState<RequestFormState, FormData>(submitRequest, {});
  const v = state.values;
  const attempt = state.attempt ?? 0;
  const { errors: e, onChange } = useFieldErrors(attempt, state.fieldErrors);

  return (
    <form action={formAction} onChange={onChange} className="relative" noValidate>
      <input type="hidden" name="answers" value={answersQuery} />
      {instructorId && <input type="hidden" name="instructor_id" value={instructorId} />}
      <SpamGuard startedAt={startedAt} />

      {/* 제출할 때마다 key 가 바뀌어서 입력칸이 서버가 돌려준 값으로 다시 채워진다 */}
      <div key={attempt} className="flex flex-col gap-6">
        {state.error && <Notice tone="danger">{state.error}</Notice>}

        <Field label="기관명" htmlFor="org_name" required hint="예) ○○초등학교, ○○구립도서관" error={e.org_name}>
          <Input id="org_name" name="org_name" defaultValue={v?.org_name} maxLength={100} autoComplete="organization" aria-invalid={!!e.org_name} />
        </Field>

        <Field label="담당자 이름" htmlFor="contact_name" required error={e.contact_name}>
          <Input id="contact_name" name="contact_name" defaultValue={v?.contact_name} maxLength={50} autoComplete="name" aria-invalid={!!e.contact_name} />
        </Field>

        <Field label="연락처" htmlFor="contact_phone" required hint="아시안허브가 이 번호로 연락드려요." error={e.contact_phone}>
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

        <Field label="이메일 (선택)" htmlFor="contact_email" error={e.contact_email}>
          <Input id="contact_email" name="contact_email" type="email" defaultValue={v?.contact_email} autoComplete="email" aria-invalid={!!e.contact_email} />
        </Field>

        <Field label="추가 요청사항 (선택)" htmlFor="message" hint="수업 목적, 학생 특징, 준비물 등 알려 주실 내용이 있으면 적어 주세요." error={e.message}>
          <Textarea id="message" name="message" rows={4} maxLength={2000} defaultValue={v?.message} />
        </Field>

        <div className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4">
          <Checkbox
            name="privacy_agreed"
            defaultChecked={v?.privacy_agreed}
            aria-invalid={!!e.privacy_agreed}
            label={
              <>
                <span className="font-bold">개인정보 수집·이용에 동의해요 (필수)</span>
                <span className="mt-1 block text-sm text-ink-muted">
                  수집 항목: 기관명, 담당자 이름, 연락처, 이메일 · 목적: 강의 요청 확인과 강사 연결을 위한 연락 · 보관: 목적을 이룬 뒤
                  지체 없이 파기.{" "}
                  <Link href="/privacy" target="_blank" className="underline">
                    개인정보 처리방침 보기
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
          {pending ? "보내는 중…" : "강의 요청 보내기"}
        </Button>
      </div>
    </form>
  );
}
