// 지원 폼 페이지: 어떤 공고에 지원하는지 보여주고 폼을 띄운다. 마감된 공고면 폼 대신 안내.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ApplyForm from "./ApplyForm";
import { ButtonLink } from "@/components/ui/Button";
import { REGIONS, labelOf } from "@/lib/constants/options";
import { formatDate } from "@/lib/dates";
import { formStartedAt } from "@/lib/spam-fields";
import { getJobForBoard } from "../../data";

export const metadata: Metadata = { title: "지원하기" };

export default function ApplyPage({ params }: PageProps<"/jobs/[id]/apply">) {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-8">
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">불러오는 중…</p>}>
        {params.then(({ id }) => (
          <Apply id={id} />
        ))}
      </Suspense>
    </main>
  );
}

async function Apply({ id }: { id: string }) {
  const job = await getJobForBoard(id);
  if (!job) notFound();

  const summary = [
    job.region && labelOf(REGIONS, job.region),
    job.event_date && formatDate(job.event_date),
    job.pay,
  ].filter(Boolean);

  return (
    <>
      <Link href={`/jobs/${job.id}`} className="text-base font-medium text-ink-muted hover:text-ink">
        ← 공고로 돌아가기
      </Link>

      <section className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">지원하기</h1>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-sm text-ink-muted">지원할 공고</p>
          <p className="text-lg font-bold">{job.title}</p>
          {summary.length > 0 && <p className="text-base text-ink-muted">{summary.join(" · ")}</p>}
        </div>
      </section>

      {job.closed ? (
        <section className="flex flex-col gap-3 rounded-2xl bg-canvas p-5 text-center">
          <p className="text-lg font-bold">마감된 공고예요.</p>
          <ButtonLink href="/jobs" variant="secondary" size="lg" full>
            다른 공고 보기
          </ButtonLink>
        </section>
      ) : (
        <>
          <p className="text-base">
            아래 내용을 써 주세요. 결과는 사이트에 나오지 않고, <span className="font-bold">아시안허브가 전화로 연락</span>
            드려요.
          </p>
          {/* 폼을 만든 시각을 서버가 적어 준다 (스팸 방지). 이 화면은 요청마다 새로 그려진다. */}
          <ApplyForm jobId={job.id} startedAt={formStartedAt()} />
        </>
      )}
    </>
  );
}
