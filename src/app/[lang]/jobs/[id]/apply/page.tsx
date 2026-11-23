// 지원 폼 페이지: 어떤 공고에 지원하는지 보여주고 폼을 띄운다. 마감된 공고면 폼 대신 안내.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ApplyForm from "./ApplyForm";
import { listInstructorNamesForApply } from "@/lib/data/public-instructors";
import { ButtonLink } from "@/components/ui/Button";
import { INTL_LOCALE, optionName } from "@/i18n/config";
import Link from "@/i18n/Link";
import { getI18n } from "@/i18n/server";
import { rich } from "@/i18n/rich";
import { formatDate } from "@/lib/dates";
import { formStartedAt } from "@/lib/spam-fields";
import { getJobForBoard } from "../../data";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.jobs.apply.metaTitle };
}

export default async function ApplyPage({ params }: PageProps<"/[lang]/jobs/[id]/apply">) {
  const { m } = await getI18n();
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-8">
      <Suspense fallback={<p className="py-8 text-center text-ink-muted">{m.common.loading}</p>}>
        {params.then(({ id }) => (
          <Apply id={id} />
        ))}
      </Suspense>
    </main>
  );
}

async function Apply({ id }: { id: string }) {
  const [{ locale, m }, job, instructors] = await Promise.all([getI18n(), getJobForBoard(id), listInstructorNamesForApply()]);
  if (!job) notFound();

  const t = m.jobs.apply;
  const summary = [
    optionName(m.options.regions, job.region),
    job.event_date && formatDate(job.event_date, INTL_LOCALE[locale]),
    job.pay,
  ].filter(Boolean);

  return (
    <>
      <Link href={`/jobs/${job.id}`} className="text-base font-medium text-ink-muted hover:text-ink">
        {t.back}
      </Link>

      <section className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-sm text-ink-muted">{t.targetJob}</p>
          <p className="text-lg font-bold" lang="ko">
            {job.title}
          </p>
          {summary.length > 0 && <p className="text-base text-ink-muted">{summary.join(" · ")}</p>}
        </div>
      </section>

      {job.closed ? (
        <section className="flex flex-col gap-3 rounded-2xl bg-canvas p-5 text-center">
          <p className="text-lg font-bold">{t.closed}</p>
          <ButtonLink href="/jobs" variant="secondary" size="lg" full>
            {m.jobs.detail.otherJobs}
          </ButtonLink>
        </section>
      ) : (
        <>
          <p className="text-base">{rich(t.intro, { contact: <span className="font-bold">{t.introContact}</span> })}</p>
          {/* 폼을 만든 시각을 서버가 적어 준다 (스팸 방지). 이 화면은 요청마다 새로 그려진다. */}
          <ApplyForm jobId={job.id} instructors={instructors} startedAt={formStartedAt()} />
        </>
      )}
    </>
  );
}
