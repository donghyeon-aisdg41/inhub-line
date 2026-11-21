// 공고 상세: 수업 정보 전체 + 큰 '지원하기' 버튼 (마감된 공고는 지원 버튼 대신 안내)
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import { COUNTRIES, FIELDS, REGIONS, TARGETS, labelOf } from "@/lib/constants/options";
import { SITE_CONTACT } from "@/lib/constants/site";
import { formatDate } from "@/lib/dates";
import { getJobForBoard, type BoardJob } from "../data";
import { DeadlineBadge } from "../DeadlineBadge";

export const metadata: Metadata = { title: "공고 상세" };

export default function JobDetailPage({ params }: PageProps<"/jobs/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-8">
      <Link href="/jobs" className="text-base font-medium text-ink-muted hover:text-ink">
        ← 일자리 목록
      </Link>

      {/* 주소의 공고 번호(params)를 읽으므로 Suspense 안에서 그린다 (Next.js 16) */}
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">공고를 불러오는 중…</p>}>
        {params.then(({ id }) => (
          <JobDetail id={id} />
        ))}
      </Suspense>
    </main>
  );
}

async function JobDetail({ id }: { id: string }) {
  const job = await getJobForBoard(id);
  if (!job) notFound();

  const rows: { label: string; value: ReactNode }[] = [
    { label: "지역", value: job.region ? labelOf(REGIONS, job.region) : null },
    { label: "장소", value: job.place },
    { label: "날짜", value: formatDate(job.event_date) || "협의해요" },
    { label: "시간", value: job.event_time },
    { label: "보수", value: job.pay },
    { label: "모집 인원", value: job.headcount ? `${job.headcount}명` : null },
    { label: "국가", value: job.country ? labelOf(COUNTRIES, job.country) : "국가 무관" },
    { label: "대상", value: job.targets.map((t) => labelOf(TARGETS, t)).join(", ") },
    { label: "지원 마감", value: job.deadline ? formatDate(job.deadline) : "모집할 때까지" },
  ];

  return (
    <>
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <DeadlineBadge job={job} />
          {job.fields.map((field) => (
            <Tag key={field} tone="brand">
              {labelOf(FIELDS, field)}
            </Tag>
          ))}
        </div>
        <h1 className="text-2xl leading-snug font-bold">{job.title}</h1>
      </section>

      <section aria-label="수업 정보" className="rounded-2xl border border-line bg-surface p-5">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 text-base">
          {rows
            .filter((row) => row.value)
            .map((row) => (
              <div key={row.label} className="contents">
                <dt className="font-medium text-ink-muted">{row.label}</dt>
                <dd className="font-medium break-words">{row.value}</dd>
              </div>
            ))}
        </dl>
      </section>

      {job.description && (
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-bold">자세한 내용</h2>
          <p className="rounded-2xl bg-surface p-5 text-base leading-relaxed whitespace-pre-line">{job.description}</p>
        </section>
      )}

      <ApplyBox job={job} />
    </>
  );
}

/** 지원 버튼. 휴대폰에서는 화면 아래에 붙어 있어서 스크롤해도 바로 누를 수 있다. */
function ApplyBox({ job }: { job: BoardJob }) {
  if (job.closed) {
    return (
      <section className="flex flex-col gap-3 rounded-2xl bg-canvas p-5 text-center">
        <p className="text-lg font-bold">마감된 공고예요.</p>
        <p className="text-base text-ink-muted">다른 공고를 확인해 보세요.</p>
        <ButtonLink href="/jobs" variant="secondary" size="lg" full>
          다른 공고 보기
        </ButtonLink>
      </section>
    );
  }

  return (
    <section className="sticky bottom-0 -mx-4 -mb-8 flex flex-col gap-2 border-t border-line bg-canvas/95 px-4 pt-3 pb-4 backdrop-blur">
      <ButtonLink href={`/jobs/${job.id}/apply`} size="lg" full>
        이 수업에 지원하기
      </ButtonLink>
      <p className="text-center text-sm text-ink-muted">
        궁금한 점은 아시안허브(
        <a href={`tel:${SITE_CONTACT.phone}`} className="font-bold underline">
          {SITE_CONTACT.phone}
        </a>
        )나 카카오톡 채널 {SITE_CONTACT.kakaoChannel}로 물어보세요.
      </p>
    </section>
  );
}
