// 일자리 공고 DB 읽기 (관리자용)
import "server-only";
import { requireAdmin } from "@/lib/auth";
import { pageRange, paged, searchFilter } from "@/lib/data/admin-list";
import { todayInSeoul } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/validation";
import type { JobPost } from "@/types/database";

/** open: 모집 중 / closed: 마감 (마감 처리했거나 마감일이 지남) / private: 작성 중(숨김) */
export type JobFilter = "all" | "open" | "closed" | "private";

export type JobWithCounts = JobPost & { applicationCount: number; newApplicationCount: number };

export async function listJobsForAdmin(filter: { show: JobFilter; q: string | null; page: number }) {
  await requireAdmin();
  const supabase = await createClient();
  const [from, to] = pageRange(filter.page);
  const today = todayInSeoul();

  let query = supabase
    .from("job_posts")
    .select("*, applications(status)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);
  // 마감일이 지난 공고는 '마감 처리'를 안 했어도 지원이 막히므로 '마감'으로 센다
  const ors: string[] = [];
  if (filter.show === "open") {
    query = query.eq("is_public", true).eq("is_closed", false);
    ors.push(`deadline.is.null,deadline.gte.${today}`);
  }
  if (filter.show === "closed") {
    query = query.eq("is_public", true);
    ors.push(`is_closed.eq.true,deadline.lt.${today}`);
  }
  if (filter.show === "private") query = query.eq("is_public", false);
  if (filter.q) ors.push(searchFilter(filter.q, ["title", "place"]));
  // '또는' 조건이 두 개면 '그리고'로 묶는다 (예: 모집 중 + 검색어)
  if (ors.length === 1) query = query.or(ors[0]);
  if (ors.length === 2) query = query.or(`and(or(${ors[0]}),or(${ors[1]}))`);

  const { data, error, count } = await query;
  if (error) throw new Error(`공고 목록을 불러오지 못했어요: ${error.message}`);

  const rows = (data as (JobPost & { applications: { status: string }[] })[]).map(({ applications, ...job }) => ({
    ...job,
    applicationCount: applications.length,
    newApplicationCount: applications.filter((a) => a.status === "received").length,
  }));
  return paged<JobWithCounts>(rows, count, filter.page);
}

export type JobForAdmin = JobPost & {
  applicationCount: number;
  request: { id: string; org_name: string } | null;
};

export async function getJobForAdmin(id: string): Promise<JobForAdmin | null> {
  await requireAdmin();
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("job_posts")
    .select("*, applications(count), request:lecture_requests(id, org_name)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`공고를 불러오지 못했어요: ${error.message}`);
  if (!data) return null;
  const { applications, ...job } = data as unknown as JobPost & {
    applications: { count: number }[];
    request: JobForAdmin["request"];
  };
  return { ...job, applicationCount: applications[0]?.count ?? 0 };
}
