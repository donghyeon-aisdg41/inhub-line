// 일자리 공고 DB 읽기 (관리자용)
import "server-only";
import { requireAdmin } from "@/lib/auth";
import { isUuid } from "@/lib/data/instructors";
import { todayInSeoul } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import type { JobPost } from "@/types/database";

export type JobFilter = "all" | "open" | "closed" | "private";

export type JobWithCounts = JobPost & { applicationCount: number; newApplicationCount: number };

export async function listJobsForAdmin(filter: JobFilter = "all"): Promise<JobWithCounts[]> {
  await requireAdmin();
  const supabase = await createClient();

  let query = supabase
    .from("job_posts")
    .select("*, applications(status)")
    .order("created_at", { ascending: false });
  // 마감일이 지난 공고는 '마감'으로 본다 (강사 게시판에서도 지원이 막힌다)
  const today = todayInSeoul();
  if (filter === "open")
    query = query.eq("is_public", true).eq("is_closed", false).or(`deadline.is.null,deadline.gte.${today}`);
  if (filter === "closed") query = query.eq("is_public", true).or(`is_closed.eq.true,deadline.lt.${today}`);
  if (filter === "private") query = query.eq("is_public", false);

  const { data, error } = await query;
  if (error) throw new Error(`공고 목록을 불러오지 못했어요: ${error.message}`);

  return (data as (JobPost & { applications: { status: string }[] })[]).map(({ applications, ...job }) => ({
    ...job,
    applicationCount: applications.length,
    newApplicationCount: applications.filter((a) => a.status === "received").length,
  }));
}

/** 모집 중인 공고 수 (공고 목록의 '모집 중'과 같은 기준). 못 읽으면 null */
export async function countOpenJobs() {
  await requireAdmin();
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("job_posts")
    .select("id", { count: "exact", head: true })
    .eq("is_public", true)
    .eq("is_closed", false)
    .or(`deadline.is.null,deadline.gte.${todayInSeoul()}`);
  return error ? null : (count ?? 0);
}

export async function getJobForAdmin(id: string) {
  await requireAdmin();
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("job_posts")
    .select("*, applications(count)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`공고를 불러오지 못했어요: ${error.message}`);
  if (!data) return null;
  const { applications, ...job } = data as JobPost & { applications: { count: number }[] };
  return { ...job, applicationCount: applications[0]?.count ?? 0 };
}
