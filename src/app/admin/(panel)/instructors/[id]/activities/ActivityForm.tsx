"use client";

// 강사 활동 추가·수정 폼: 사진 → 어떤 수업 → 장소·지역·날짜 → 기관 후기(선택) → 공개 여부
import Link from "next/link";
import { useActionState } from "react";
import { useFieldErrors } from "@/lib/useFieldErrors";
import { saveActivity, type ActivityFormState, type ActivityValues } from "./actions";
import ActivityPhotos from "./ActivityPhotos";
import { buttonClass, Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Choice";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { REGIONS } from "@/lib/constants/options";
import type { InstructorActivity } from "@/types/database";

function toValues(activity?: InstructorActivity | null): ActivityValues {
  return {
    title: activity?.title ?? "",
    place: activity?.place ?? "",
    region: activity?.region ?? "",
    activity_date: activity?.activity_date ?? "",
    photo_paths: activity?.photo_paths ?? [],
    review: activity?.review ?? "",
    review_by: activity?.review_by ?? "",
    is_public: activity?.is_public ?? true,
  };
}

export default function ActivityForm({
  instructorId,
  activity,
}: {
  instructorId: string;
  activity?: InstructorActivity | null;
}) {
  const [state, formAction, pending] = useActionState<ActivityFormState, FormData>(saveActivity, {});
  const v = state.values ?? toValues(activity);
  const attempt = state.attempt ?? 0;
  const { errors: e, onChange } = useFieldErrors(attempt, state.fieldErrors);
  const backHref = `/admin/instructors/${instructorId}?tab=activities`;

  return (
    <form key={attempt} action={formAction} onChange={onChange} className="flex flex-col gap-6">
      <input type="hidden" name="instructor_id" value={instructorId} />
      {activity && <input type="hidden" name="id" value={activity.id} />}

      <Card className="flex flex-col gap-3">
        <div>
          <h2 className="text-lg font-bold">
            활동 사진<span className="ml-1 text-danger" aria-hidden>*</span>
          </h2>
          <p className="text-sm text-ink-muted">수업 현장이 잘 보이는 사진을 골라 주세요. 첫 번째 사진이 대표 사진이에요.</p>
        </div>
        <p className="rounded-xl bg-accent-soft px-4 py-3 text-sm text-ink">
          <b>올리기 전에 꼭 확인해 주세요.</b> 학생(특히 어린이) 얼굴이 알아볼 수 있게 나온 사진은 기관이나 보호자의 동의를 받은
          사진만 올려 주세요. 동의가 없다면 얼굴이 안 보이는 사진(뒷모습, 손, 만든 작품 등)을 써 주세요.
        </p>
        <ActivityPhotos defaultPaths={v.photo_paths} error={e.photo_paths} />
      </Card>

      <Card className="flex flex-col gap-6">
        <h2 className="text-lg font-bold">수업 내용</h2>

        <Field label="어떤 수업이었나요?" htmlFor="title" required hint="예) 다문화 체험수업, 작가와의 만남" error={e.title}>
          <Input id="title" name="title" defaultValue={v.title} maxLength={80} aria-invalid={!!e.title} />
        </Field>

        <Field label="장소" htmlFor="place" hint="예) OO초등학교, OO도서관" error={e.place}>
          <Input id="place" name="place" defaultValue={v.place} maxLength={80} aria-invalid={!!e.place} />
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="지역" htmlFor="region" error={e.region}>
            <Select id="region" name="region" defaultValue={v.region} aria-invalid={!!e.region}>
              <option value="">고르지 않음</option>
              {REGIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="수업한 날" htmlFor="activity_date" error={e.activity_date}>
            <Input id="activity_date" name="activity_date" type="date" defaultValue={v.activity_date} aria-invalid={!!e.activity_date} />
          </Field>
        </div>
      </Card>

      <Card className="flex flex-col gap-6">
        <div>
          <h2 className="text-lg font-bold">기관 후기 (선택)</h2>
          <p className="text-sm text-ink-muted">기관에서 받은 후기가 있으면 한마디 적어 주세요. 비워 두면 사진만 보여요.</p>
        </div>
        <Field label="후기" htmlFor="review" hint="예) 아이들이 베트남 놀이를 정말 재미있어했어요!" error={e.review}>
          <Textarea id="review" name="review" rows={3} defaultValue={v.review} maxLength={300} aria-invalid={!!e.review} />
        </Field>
        <Field label="후기를 남긴 곳" htmlFor="review_by" hint="예) OO초등학교 담당 선생님" error={e.review_by}>
          <Input id="review_by" name="review_by" defaultValue={v.review_by} maxLength={50} aria-invalid={!!e.review_by} />
        </Field>
      </Card>

      <Card>
        <Checkbox
          name="is_public"
          defaultChecked={v.is_public}
          label={
            <>
              <span className="font-bold">사이트에 공개하기</span>
              <span className="block text-sm text-ink-muted">
                체크하면 강사 상세 화면과 ‘수업 현장’ 페이지에 보여요. 강사 프로필이 비공개면 활동도 보이지 않아요.
              </span>
            </>
          }
        />
      </Card>

      {state.error && (
        <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger" role="alert">
          {state.error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={backHref} className={buttonClass({ variant: "ghost" })}>
          취소
        </Link>
        <Button type="submit" disabled={pending} className="sm:min-w-40">
          {pending ? "저장 중…" : "저장"}
        </Button>
      </div>
    </form>
  );
}
