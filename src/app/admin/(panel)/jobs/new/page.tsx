import type { Metadata } from "next";
import Link from "next/link";
import JobForm from "../JobForm";
import type { JobValues } from "../actions";
import { requireAdmin } from "@/lib/auth";
import { BUDGET_RANGES, CLASS_FORMATS, COUNTRIES, HEADCOUNT_RANGES, labelOf } from "@/lib/constants/options";
import { getRequestForAdmin, type RequestWithInstructor } from "@/lib/data/requests";

export const metadata: Metadata = { title: "새 공고" };

/** 기관 요청 내용으로 공고 칸을 미리 채운다. 기관 이름·연락처는 강사에게 보이면 안 되므로 넣지 않는다. */
function fromRequest(r: RequestWithInstructor): Partial<JobValues> {
  const country = r.country ? labelOf(COUNTRIES, r.country) : null;
  const details = [
    r.headcount_range && `인원: ${labelOf(HEADCOUNT_RANGES, r.headcount_range)}`,
    r.class_format && `수업 형태: ${labelOf(CLASS_FORMATS, r.class_format)}`,
    r.includes_material_cost && "재료비 포함",
    r.schedule_flexible && "일정은 협의할 수 있어요",
  ].filter(Boolean);
  return {
    title: `${country ? `${country} ` : ""}문화 수업 강사 모집`,
    fields: r.fields,
    country: r.country ?? "",
    targets: r.targets,
    event_date: r.preferred_date ?? "",
    event_time: r.preferred_time ?? "",
    region: r.region ?? "",
    pay: r.budget_range ? labelOf(BUDGET_RANGES, r.budget_range) : "",
    description: details.join("\n"),
    state: "draft",
    request_id: r.id,
  };
}

export default async function NewJobPage({ searchParams }: PageProps<"/admin/jobs/new">) {
  await requireAdmin();
  const { request } = await searchParams;
  const r = typeof request === "string" ? await getRequestForAdmin(request) : null;

  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-6 px-4 py-8 sm:mx-0 sm:px-0 sm:py-2">
      <div className="flex flex-col gap-1">
        <Link href={r ? `/admin/requests/${r.id}` : "/admin/jobs"} className="text-sm text-ink-muted hover:underline">
          {r ? `← ${r.org_name} 요청으로` : "← 공고 목록"}
        </Link>
        <h1 className="text-2xl font-bold">새 공고</h1>
        <p className="text-sm text-ink-muted">
          {r
            ? "요청 내용으로 칸을 채웠어요. 장소는 강사에게 보여도 되는 만큼만 적고, 확인한 뒤 ‘모집 중’으로 바꿔 주세요."
            : "강사들이 휴대폰으로 많이 봐요. 쉬운 말로 짧게 써 주세요."}
        </p>
      </div>
      <JobForm prefill={r ? fromRequest(r) : undefined} requestLabel={r?.org_name} />
    </main>
  );
}
