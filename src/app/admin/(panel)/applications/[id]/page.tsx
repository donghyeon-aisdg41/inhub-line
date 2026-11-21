// 지원자 상세: 지원 내용 + 연락처 + 상태 변경·강사 프로필 연결·관리자 메모
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import DeleteApplicationButton from "./DeleteApplicationButton";
import ProcessForm from "./ProcessForm";
import { PhoneLinks } from "@/components/admin/PhoneLinks";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { COUNTRIES, labelOf } from "@/lib/constants/options";
import { getApplicationForAdmin, listInstructorChoices } from "@/lib/data/applications";
import { formatDateTime } from "@/lib/dates";

export const metadata: Metadata = { title: "지원자 상세" };

export default async function AdminApplicationDetailPage({ params }: PageProps<"/admin/applications/[id]">) {
  const { id } = await params;
  const a = await getApplicationForAdmin(id);
  if (!a) notFound();
  const instructors = await listInstructorChoices(a.nationality);

  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-2">
        <Link href="/admin/applications" className="text-sm text-ink-muted hover:underline">
          ← 지원자 목록
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={a.status} />
          <span className="text-sm text-ink-muted">지원일 {formatDateTime(a.created_at)}</span>
        </div>
        <h1 className="text-2xl font-bold">{a.applicant_name}</h1>
      </div>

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
          adminMemo={a.admin_memo}
          instructorId={a.instructor_id}
          applicantNationality={a.nationality}
          instructors={instructors}
        />
      </Card>

      <div className="mt-6 border-t border-line pt-6">
        <DeleteApplicationButton id={a.id} name={a.applicant_name} />
      </div>
    </main>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:gap-4">
      <dt className="text-sm font-bold text-ink-muted">{label}</dt>
      <dd className="text-base">{children}</dd>
    </div>
  );
}
