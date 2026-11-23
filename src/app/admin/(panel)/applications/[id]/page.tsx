// 강사 지원 상세: 지원 내용 + 연락처 + 처리(상태·강사 프로필 연결·메모) + 기록
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteApplication } from "../actions";
import ProcessForm from "./ProcessForm";
import { ConfirmForm } from "@/components/admin/ConfirmForm";
import { DetailRow as Row } from "@/components/admin/DetailRow";
import { NotesTimeline } from "@/components/admin/NotesTimeline";
import { PhoneLinks } from "@/components/admin/PhoneLinks";
import { Card } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { COUNTRIES, labelOf } from "@/lib/constants/options";
import { getApplicationForAdmin, listInstructorChoices } from "@/lib/data/applications";
import { listNotes } from "@/lib/data/notes";
import { formatDateTime } from "@/lib/dates";

export const metadata: Metadata = { title: "강사 지원 상세" };

export default async function AdminApplicationDetailPage({ params, searchParams }: PageProps<"/admin/applications/[id]">) {
  const { id } = await params;
  const { linked, from } = await searchParams;
  const a = await getApplicationForAdmin(id);
  if (!a) notFound();
  // 보던 목록(공고의 '지원자' 탭이나 모든 지원자, 걸러 보기 포함)으로 돌아간다. 없으면 그 공고의 지원자 탭
  const listHref =
    typeof from === "string" && (from.startsWith("/admin/jobs/") || from.startsWith("/admin/applications"))
      ? from
      : a.job
        ? `/admin/jobs/${a.job.id}`
        : "/admin/applications";
  const [instructors, notes] = await Promise.all([listInstructorChoices(a.nationality), listNotes({ application_id: a.id })]);

  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-2">
        <Link href={listHref} className="text-sm text-ink-muted hover:underline">
          ← {listHref.startsWith("/admin/jobs/") && a.job ? `‘${a.job.title}’ 지원자 목록` : "모든 지원자"}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={a.status} />
          <span className="text-sm text-ink-muted">지원일 {formatDateTime(a.created_at)}</span>
        </div>
        <h1 className="text-2xl font-bold">{a.applicant_name}</h1>
      </div>

      {linked === "1" && a.instructor && <Notice>‘{a.instructor.nickname}’ 프로필을 만들고 이 지원자와 연결했어요.</Notice>}

      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">지원 내용</h2>
        <dl className="grid gap-3">
          <Row label="연락처">
            <PhoneLinks phone={a.applicant_phone} size="lg" />
          </Row>
          <Row label="국적">{a.nationality ? labelOf(COUNTRIES, a.nationality) : "–"}</Row>
          <Row label="지원 공고">
            {a.job ? (
              <Link href={`/admin/jobs/${a.job.id}`} className="font-bold underline-offset-2 hover:underline">
                {a.job.title}
              </Link>
            ) : (
              <span className="text-ink-muted">삭제된 공고</span>
            )}
          </Row>
          {a.job?.request_id && (
            <Row label="기관 요청">
              <Link href={`/admin/requests/${a.job.request_id}`} className="font-bold underline-offset-2 hover:underline">
                이 공고가 나온 요청 보기
              </Link>
            </Row>
          )}
          <Row label="지원 메시지">
            {a.message ? <span className="whitespace-pre-line">{a.message}</span> : <span className="text-ink-muted">없음</span>}
          </Row>
          <Row label="연결된 프로필">
            {a.instructor ? (
              <Link href={`/admin/instructors/${a.instructor.id}`} className="font-bold underline-offset-2 hover:underline">
                {a.instructor.nickname}
              </Link>
            ) : (
              <span className="text-ink-muted">아직 연결하지 않음</span>
            )}
          </Row>
        </dl>
      </Card>

      <Card>
        <ProcessForm
          id={a.id}
          status={a.status}
          instructorId={a.instructor_id}
          applicantNationality={a.nationality}
          instructors={instructors}
          jobOpen={!!a.job && !a.job.is_closed}
          fromRequest={!!a.job?.request_id}
        />
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">처리 기록</h2>
        <NotesTimeline notes={notes} legacyMemo={a.admin_memo} createdAt={a.created_at} />
      </Card>

      <div className="mt-6 border-t border-line pt-6">
        <ConfirmForm
          action={deleteApplication}
          fields={{ id: a.id }}
          message={`‘${a.applicant_name}’ 님의 지원을 삭제할까요?\n삭제하면 되돌릴 수 없어요. 실제 지원이라면 삭제 대신 ‘반려’로 바꾸는 걸 권해요.`}
        >
          이 지원 삭제하기 (스팸·테스트용)
        </ConfirmForm>
      </div>
    </main>
  );
}
