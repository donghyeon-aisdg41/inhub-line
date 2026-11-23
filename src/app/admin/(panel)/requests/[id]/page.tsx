// 강의 요청 상세: 한 줄 요약 + 기관 연락처 + 상태 버튼(누르면 바로 저장) + 관리자 메모 + 수요자 답변 8개
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import DeleteRequestButton from "./DeleteRequestButton";
import { saveRequestMemo, setRequestStatus } from "../actions";
import MemoForm from "../../MemoForm";
import StatusButtons from "../../StatusButtons";
import { PhoneLinks } from "@/components/admin/PhoneLinks";
import { Card } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  BUDGET_RANGES,
  CLASS_FORMATS,
  COUNTRIES,
  FIELDS,
  HEADCOUNT_RANGES,
  REGIONS,
  SUBMISSION_STATUSES,
  TARGETS,
  labelOf,
  type Option,
} from "@/lib/constants/options";
import { getRequestForAdmin } from "@/lib/data/requests";
import { formatDate, formatDateTime } from "@/lib/dates";

export const metadata: Metadata = { title: "강의 요청 상세" };

const labels = (options: readonly Option[], values: string[]) => values.map((v) => labelOf(options, v)).join(", ");

export default async function AdminRequestDetailPage({ params, searchParams }: PageProps<"/admin/requests/[id]">) {
  const { id } = await params;
  const { changed, from } = await searchParams;
  // 걸러 보던 목록(예: 접수만)으로 돌아가게 한다
  const listHref = typeof from === "string" && from.startsWith("/admin/requests") ? from : "/admin/requests";
  const r = await getRequestForAdmin(id);
  if (!r) notFound();

  const schedule = [
    r.preferred_date && formatDate(r.preferred_date),
    r.preferred_time,
    r.schedule_flexible && "(아직 미정·협의 가능)",
  ]
    .filter(Boolean)
    .join(" ");

  // 통화하면서 한눈에 보는 한 줄 요약 (비어 있는 항목은 빼고)
  const summary = [
    schedule,
    [r.region && labelOf(REGIONS, r.region), r.address].filter(Boolean).join(" "),
    [labels(TARGETS, r.targets), r.headcount_range && labelOf(HEADCOUNT_RANGES, r.headcount_range)]
      .filter(Boolean)
      .join(" "),
    r.country && labelOf(COUNTRIES, r.country),
    labels(FIELDS, r.fields),
    r.class_format && labelOf(CLASS_FORMATS, r.class_format),
    r.budget_range &&
      `강사료 ${labelOf(BUDGET_RANGES, r.budget_range)}${r.includes_material_cost ? "(재료비 포함)" : ""}`,
  ].filter(Boolean);

  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-2">
        <Link href={listHref} className="text-sm text-ink-muted hover:underline">
          ← 강의 요청 목록
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={r.status} />
          <span className="text-sm text-ink-muted">요청일 {formatDateTime(r.created_at)}</span>
        </div>
        <h1 className="text-2xl font-bold">{r.org_name}</h1>
        {summary.length > 0 && (
          <p className="rounded-xl border border-line bg-surface px-4 py-3 text-base leading-relaxed">
            📌 {summary.join(" · ")}
          </p>
        )}
      </div>

      {changed === "1" && <Notice>상태를 ‘{labelOf(SUBMISSION_STATUSES, r.status)}’(으)로 바꿨어요.</Notice>}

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
              <Link
                href={`/admin/instructors/${r.instructor.id}`}
                className="font-bold underline-offset-2 hover:underline"
              >
                {r.instructor.nickname}
              </Link>
            ) : (
              <span className="text-ink-muted">선택하지 않음 (또는 삭제된 프로필)</span>
            )}
          </Row>
        </dl>
      </Card>

      <Card className="flex flex-col gap-6">
        <StatusButtons
          id={r.id}
          current={r.status}
          back={`/admin/requests/${r.id}?changed=1&from=${encodeURIComponent(listHref)}`}
          action={setRequestStatus}
        />
        <MemoForm id={r.id} memo={r.admin_memo} action={saveRequestMemo} />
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
          <Row label="5. 지역·주소">
            {[r.region && labelOf(REGIONS, r.region), r.address].filter(Boolean).join(" · ") || "–"}
          </Row>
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

      <div className="mt-6 border-t border-line pt-6">
        <DeleteRequestButton id={r.id} orgName={r.org_name} />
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
