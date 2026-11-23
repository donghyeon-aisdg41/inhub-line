// 모든 지원자: 공고와 상관없이 강사 지원을 한 번에 본다 (보통은 공고 화면의 '지원자' 탭에서 본다)
import type { Metadata } from "next";
import Link from "next/link";
import ApplicationsList from "./ApplicationsList";
import { hrefWith } from "@/components/admin/FilterChips";
import { getJobForAdmin } from "@/lib/data/jobs";
import { isUuid } from "@/lib/validation";

export const metadata: Metadata = { title: "모든 지원자" };

const BASE = "/admin/applications";

export default async function AdminApplicationsPage({ searchParams }: PageProps<"/admin/applications">) {
  const params = await searchParams;
  const jobId = isUuid(params.job) ? params.job : null;
  const job = jobId ? await getJobForAdmin(jobId) : null;

  return (
    <main className="mx-auto flex w-full max-w-screen-lg flex-col gap-5 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <Link href="/admin/jobs" className="text-sm text-ink-muted hover:underline">
          ← 공고 목록
        </Link>
        <h1 className="text-2xl font-bold">모든 지원자</h1>
        <p className="text-sm text-ink-muted">
          이주민 강사가 일자리 게시판의 공고를 보고 보낸 지원이에요. 공고별로 보려면 공고를 열어 ‘지원자’ 탭을 보세요.
        </p>
        {job && (
          <p className="text-sm text-ink-muted">
            ‘{job.title}’ 공고의 지원자만 보고 있어요.{" "}
            <Link
              href={hrefWith(BASE, { status: typeof params.status === "string" ? params.status : null }, { job: null })}
              className="font-bold text-ink hover:underline"
            >
              모든 공고 보기
            </Link>
          </p>
        )}
      </div>

      <ApplicationsList basePath={BASE} params={params} />
    </main>
  );
}
