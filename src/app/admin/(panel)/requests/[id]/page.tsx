// 기관 요청 상세: 수요자 답변 8개 + 기관 정보 + 처리(상태·보낼 강사·메모) + 기록 + 이 요청으로 만든 공고
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteRequest } from "../actions";
import ProcessForm from "./ProcessForm";
import { ConfirmForm } from "@/components/admin/ConfirmForm";
import { DetailRow as Row } from "@/components/admin/DetailRow";
import { NotesTimeline } from "@/components/admin/NotesTimeline";
import { PhoneLinks } from "@/components/admin/PhoneLinks";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  BUDGET_RANGES,
  CLASS_FORMATS,
  COUNTRIES,
  FIELDS,
  HEADCOUNT_RANGES,
  REGIONS,
  TARGETS,
  labelOf,
  type Option,
} from "@/lib/constants/options";
import { listInstructorChoices } from "@/lib/data/applications";
import { listNotes } from "@/lib/data/notes";
import { getRequestForAdmin, listJobsFromRequest } from "@/lib/data/requests";
import { formatDate, formatDateTime } from "@/lib/dates";

export const metadata: Metadata = { title: "기관 요청 상세" };

const labels = (options: readonly Option[], values: string[]) => values.map((v) => labelOf(options, v)).join(", ");

export default async function AdminRequestDetailPage({ params }: PageProps<"/admin/requests/[id]">) {
  const { id } = await params;
  const r = await getRequestForAdmin(id);
  if (!r) notFound();
  const [notes, instructors, jobs] = await Promise.all([
    listNotes({ request_id: r.id }),
    listInstructorChoices(r.country),
    listJobsFromRequest(r.id),
  ]);

  const schedule = [r.preferred_date && formatDate(r.preferred_date), r.preferred_time, r.schedule_flexible && "(아직 미정·협의 가능)"]
    .filter(Boolean)
    .join(" ");

  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-2">
        <Link href="/admin/requests" className="text-sm text-ink-muted hover:underline">
          ← 기관 요청 목록
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={r.status} />
          <span className="text-sm text-ink-muted">요청일 {formatDateTime(r.created_at)}</span>
        </div>
        <h1 className="text-2xl font-bold">{r.org_name}</h1>
      </div>

      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">기관 연락처</h2>
        <dl className="grid gap-3">
          <Row label="담당자">{r.contact_name}</Row>
          <Row label="연락처">
            <PhoneLinks phone={r.contact_phone} size="lg" />
          </Row>
          {r.contact_email && (
            <Row label="이메일">
              <a href={`mailto:${r.contact_email}`} className="underline-offset-2 hover:underline">
                {r.contact_email}
              </a>
            </Row>
          )}
          <Row label="희망 강사">
            {r.instructor ? (
              <Link href={`/admin/instructors/${r.instructor.id}`} className="font-bold underline-offset-2 hover:underline">
                {r.instructor.nickname}
              </Link>
            ) : (
              <span className="text-ink-muted">선택하지 않음 (또는 삭제된 프로필)</span>
            )}
          </Row>
          <Row label="보낼 강사">
            {r.matched ? (
              <Link href={`/admin/instructors/${r.matched.id}`} className="font-bold underline-offset-2 hover:underline">
                {r.matched.nickname}
              </Link>
            ) : (
              <span className="text-ink-muted">아직 정하지 않음</span>
            )}
          </Row>
        </dl>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">요청 내용</h2>
        {/* 강사 상세에서 질문 없이 바로 보낸 요청은 분야·형태·강사료가 비어 있다 */}
        {r.fields.length === 0 && !r.class_format && !r.budget_range && (
          <p className="rounded-xl bg-accent-soft px-4 py-3 text-sm text-ink">
            강사 상세에서 <b>바로 보낸 요청</b>이에요. 비어 있는 수업 정보는 연락할 때 확인해 주세요.
          </p>
        )}
        <dl className="grid gap-3">
          <Row label="1. 분야">{labels(FIELDS, r.fields) || "–"}</Row>
          <Row label="2. 국가">{r.country ? labelOf(COUNTRIES, r.country) : "–"}</Row>
          <Row label="3. 대상">{labels(TARGETS, r.targets) || "–"}</Row>
          <Row label="4. 인원">{r.headcount_range ? labelOf(HEADCOUNT_RANGES, r.headcount_range) : "–"}</Row>
          <Row label="5. 지역·주소">{[r.region && labelOf(REGIONS, r.region), r.address].filter(Boolean).join(" · ") || "–"}</Row>
          <Row label="6. 일시">{schedule || "–"}</Row>
          <Row label="7. 수업 형태">{r.class_format ? labelOf(CLASS_FORMATS, r.class_format) : "–"}</Row>
          <Row label="8. 강사료">
            {r.budget_range ? labelOf(BUDGET_RANGES, r.budget_range) : "–"}
            {r.includes_material_cost && " (재료비 포함)"}
          </Row>
          {r.message && (
            <Row label="추가 요청">
              <span className="whitespace-pre-line">{r.message}</span>
            </Row>
          )}
        </dl>
      </Card>

      <Card className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">이 요청으로 만든 공고</h2>
            <p className="text-sm text-ink-muted">강사를 모집해야 하면 요청 내용을 채운 공고를 바로 만들 수 있어요.</p>
          </div>
          <Link href={`/admin/jobs/new?request=${r.id}`} className={buttonClass({ variant: "secondary" })}>
            + 이 요청으로 공고 만들기
          </Link>
        </div>
        {jobs.length > 0 && (
          <ul className="flex flex-col gap-2">
            {jobs.map((job) => (
              <li key={job.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3">
                <Link href={`/admin/jobs/${job.id}`} className="font-bold hover:underline">
                  {job.title}
                </Link>
                <Link href={`/admin/applications?job=${job.id}`} className="text-sm text-ink-muted hover:underline">
                  {!job.is_public ? "작성 중" : job.is_closed ? "마감" : "모집 중"} · 지원자 {job.applicationCount}명
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <ProcessForm
          id={r.id}
          status={r.status}
          matchedInstructorId={r.matched_instructor_id}
          wishedInstructorId={r.instructor_id}
          country={r.country}
          instructors={instructors}
        />
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">처리 기록</h2>
        <NotesTimeline notes={notes} legacyMemo={r.admin_memo} createdAt={r.created_at} />
      </Card>

      <div className="mt-6 border-t border-line pt-6">
        <ConfirmForm
          action={deleteRequest}
          fields={{ id: r.id }}
          message={`‘${r.org_name}’ 요청을 삭제할까요?\n삭제하면 되돌릴 수 없어요. 실제 요청이라면 삭제 대신 ‘반려’로 바꾸는 걸 권해요.`}
        >
          이 요청 삭제하기 (스팸·테스트용)
        </ConfirmForm>
      </div>
    </main>
  );
}
