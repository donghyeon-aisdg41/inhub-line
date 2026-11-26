"use client";

// 강사 프로필 작성·수정 폼. 순서는 기획안 질문 리스트 그대로:
// 닉네임 → 한 줄 소개 → 키워드 → 국적 → 수업 분야 → 수업 방식·대상 → 지역 → 활동 경력 → 자격증
import Link from "next/link";
import { useActionState } from "react";
import { useFieldErrors } from "@/lib/useFieldErrors";
import { saveInstructor, type InstructorFormState, type InstructorValues } from "./actions";
import PhotoUpload from "./PhotoUpload";
import { buttonClass, Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ChoiceGroup, Checkbox } from "@/components/ui/Choice";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { CLASS_FORMATS, COUNTRIES, FIELDS, REGIONS, TARGETS } from "@/lib/constants/options";
import { formatPhone } from "@/lib/phone";
import type { InstructorProfile } from "@/types/database";

/** 새 프로필을 지원자 정보로 시작할 때 채울 값 */
export type InstructorPrefill = { nickname: string; nationality: string | null; phone?: string | null };

function toValues(instructor?: InstructorProfile | null, prefill?: InstructorPrefill, phone?: string | null): InstructorValues {
  return {
    nickname: instructor?.nickname ?? prefill?.nickname ?? "",
    phone: formatPhone(phone ?? prefill?.phone ?? ""),
    intro: instructor?.intro ?? "",
    keywords: instructor?.keywords.join(", ") ?? "",
    nationality: instructor?.nationality ?? prefill?.nationality ?? "",
    fields: instructor?.fields ?? [],
    class_formats: instructor?.class_formats ?? [],
    targets: instructor?.targets ?? [],
    regions: instructor?.regions ?? [],
    nationwide: instructor?.nationwide ?? false,
    career: instructor?.career ?? "",
    certificates: instructor?.certificates ?? "",
    photo_path: instructor?.photo_path ?? "",
    is_public: instructor?.is_public ?? false,
  };
}

export default function InstructorForm({
  instructor,
  phone,
  prefill,
  applicationId,
}: {
  instructor?: InstructorProfile | null;
  /** 관리자 전용 표에 저장된 강사 전화번호 */
  phone?: string | null;
  prefill?: InstructorPrefill;
  /** 이 지원에서 왔으면 저장 후 그 지원과 연결한다 */
  applicationId?: string;
}) {
  const [state, formAction, pending] = useActionState<InstructorFormState, FormData>(saveInstructor, {});
  // 저장에 실패하면 방금 입력한 값을 다시 채워 준다
  const v = state.values ?? toValues(instructor, prefill, phone);
  const attempt = state.attempt ?? 0;

  // 오류가 난 칸을 고치기 시작하면 그 칸의 오류 문구는 바로 숨긴다
  const { errors: e, onChange } = useFieldErrors(attempt, state.fieldErrors);

  return (
    <form
      // 저장 시도마다 폼을 새로 그린다. 그래야 선택칸(국적 등)까지 방금 입력한 값으로 정확히 되살아난다.
      key={attempt}
      action={formAction}
      onChange={onChange}
      className="flex flex-col gap-6"
    >
      {instructor && <input type="hidden" name="id" value={instructor.id} />}
      {applicationId && <input type="hidden" name="application_id" value={applicationId} />}

      <Card className="flex flex-col gap-6">
        <h2 className="text-lg font-bold">기본 정보</h2>

        <Field label="프로필 사진">
          <PhotoUpload defaultPath={v.photo_path} error={e.photo_path} />
        </Field>

        <Field label="닉네임" htmlFor="nickname" required hint="사이트에 보이는 이름이에요." error={e.nickname}>
          <Input id="nickname" name="nickname" defaultValue={v.nickname} maxLength={50} aria-invalid={!!e.nickname} />
        </Field>

        <Field
          label="전화번호 (관리자만 봐요)"
          htmlFor="phone"
          hint="사이트에는 보이지 않아요. 강사가 일자리에 지원할 때 이 번호를 쓰면 이 프로필로 확인돼요. 비워 두면 이 강사는 지원할 수 없어요."
          error={e.phone}
        >
          <Input
            id="phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            placeholder="010-1234-5678"
            defaultValue={v.phone}
            aria-invalid={!!e.phone}
          />
        </Field>

        <Field
          label="한 줄 소개"
          htmlFor="intro"
          hint="강사를 한 문장으로 소개해 주세요. 예) 베트남 전통 놀이로 아이들과 함께 웃는 수업을 해요"
          error={e.intro}
        >
          <Textarea id="intro" name="intro" rows={2} defaultValue={v.intro} maxLength={200} aria-invalid={!!e.intro} />
        </Field>

        <Field
          label="키워드"
          htmlFor="keywords"
          hint="쉼표(,)로 나눠서 3~5개 정도 적어 주세요. 예) 전통놀이, 음식, 아오자이"
          error={e.keywords}
        >
          <Input id="keywords" name="keywords" defaultValue={v.keywords} aria-invalid={!!e.keywords} />
        </Field>

        <Field label="국적" htmlFor="nationality" required error={e.nationality}>
          <Select id="nationality" name="nationality" defaultValue={v.nationality} aria-invalid={!!e.nationality}>
            <option value="">골라 주세요</option>
            {COUNTRIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>
        </Field>
      </Card>

      <Card className="flex flex-col gap-6">
        <div>
          <h2 className="text-lg font-bold">수업 정보</h2>
          <p className="text-sm text-ink-muted">추천에 쓰여요. 해당하는 것을 모두 골라 주세요.</p>
        </div>

        <Field label="수업 분야">
          <ChoiceGroup name="fields" options={FIELDS} multiple defaultValue={v.fields} legend="수업 분야" />
        </Field>
        <Field label="수업 방식">
          <ChoiceGroup name="class_formats" options={CLASS_FORMATS} multiple defaultValue={v.class_formats} legend="수업 방식" />
        </Field>
        <Field label="대상">
          <ChoiceGroup name="targets" options={TARGETS} multiple defaultValue={v.targets} legend="대상" />
        </Field>
        <Field label="수업 가능 지역">
          <ChoiceGroup name="regions" options={REGIONS} multiple columns={3} defaultValue={v.regions} legend="수업 가능 지역" />
          <Checkbox
            name="nationwide"
            defaultChecked={v.nationwide}
            label={
              <>
                <span className="font-bold">일정에 따라 전국 가능</span>
                <span className="block text-sm text-ink-muted">체크하면 다른 지역으로 찾아도 목록 뒤쪽에 나와요.</span>
              </>
            }
          />
        </Field>
      </Card>

      <Card className="flex flex-col gap-6">
        <h2 className="text-lg font-bold">경력</h2>
        <Field label="활동 경력" htmlFor="career" hint="한 줄에 하나씩 적으면 보기 좋아요.">
          <Textarea id="career" name="career" rows={5} defaultValue={v.career} />
        </Field>
        <Field label="자격증" htmlFor="certificates">
          <Textarea id="certificates" name="certificates" rows={3} defaultValue={v.certificates} />
        </Field>
      </Card>

      <Card className="flex flex-col gap-3">
        <Checkbox
          name="is_public"
          defaultChecked={v.is_public}
          disabled={!!instructor?.archived_at}
          label={
            <>
              <span className="font-bold">사이트에 공개하기</span>
              <span className="block text-sm text-ink-muted">
                {instructor?.archived_at
                  ? "보관함에 있는 프로필은 공개할 수 없어요. 먼저 보관함에서 꺼내 주세요."
                  : "체크하면 추천 결과와 강사 상세 화면에 보여요. 공개하려면 한 줄 소개와 수업 정보가 모두 필요해요."}
              </span>
            </>
          }
        />
        {e.is_public && (
          <p className="text-sm font-medium text-danger" role="alert">
            {e.is_public}
          </p>
        )}
      </Card>

      {state.error && (
        <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger" role="alert">
          {state.error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href={applicationId ? `/admin/applications/${applicationId}` : "/admin/instructors"}
          className={buttonClass({ variant: "ghost" })}
        >
          취소
        </Link>
        <Button type="submit" disabled={pending} className="sm:min-w-40">
          {pending ? "저장 중…" : "저장"}
        </Button>
      </div>
    </form>
  );
}
