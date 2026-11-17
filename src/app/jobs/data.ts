// 일자리 공고 DB 읽기 (방문자·강사용). 공개(is_public)된 공고만 읽힌다 (DB 보안 규칙 RLS).
import "server-only";
import { isUuid } from "@/lib/data/instructors";
import { FIELDS, REGIONS, TARGETS, valuesOf } from "@/lib/constants/options";
import { daysUntil, todayInSeoul } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import type { JobPost } from "@/types/database";

export type JobBoardFilter = {
  field?: string;
  region?: string;
  target?: string;
};

export type BoardJob = JobPost & {
  /** 마감 처리했거나 마감일이 지난 공고 */
  closed: boolean;
  /** 마감일까지 남은 날 (마감일이 없으면 null) */
  daysLeft: number | null;
};

/** 주소(?field=...&region=...)에서 온 값 중 선택지에 있는 값만 남긴다 */
export function parseFilter(params: Record<string, string | string[] | undefined>): JobBoardFilter {
  const pick = (key: string, allowed: string[]) => {
    const value = params[key];
    return typeof value === "string" && allowed.includes(value) ? value : undefined;
  };
  return {
    field: pick("field", valuesOf(FIELDS)),
    region: pick("region", valuesOf(REGIONS)),
    target: pick("target", valuesOf(TARGETS)),
  };
}

/** 게시판 목록: 모집 중인 공고 먼저, 그 안에서는 최신순. 마감된 공고는 뒤에 '마감'으로 보인다. */
export async function listJobsForBoard(filter: JobBoardFilter): Promise<BoardJob[]> {
  const supabase = await createClient();

  let query = supabase
    .from("job_posts")
    .select("*")
    .eq("is_public", true)
    .order("created_at", { ascending: false });
  if (filter.field) query = query.contains("fields", [filter.field]);
  if (filter.target) query = query.contains("targets", [filter.target]);
  if (filter.region) query = query.eq("region", filter.region);

  const { data, error } = await query;
  if (error) throw new Error(`공고 목록을 불러오지 못했어요: ${error.message}`);

  const today = todayInSeoul();
  const jobs = (data as JobPost[]).map((job) => withDeadline(job, today));

  // 정렬은 안정적이라 같은 그룹 안에서는 최신순이 그대로 유지된다
  return jobs.sort((a, b) => Number(a.closed) - Number(b.closed));
}

/** 공고 하나 (상세 페이지). 없거나 숨긴 공고면 null */
export async function getJobForBoard(id: string): Promise<BoardJob | null> {
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("job_posts").select("*").eq("id", id).eq("is_public", true).maybeSingle();
  if (error) throw new Error(`공고를 불러오지 못했어요: ${error.message}`);
  return data ? withDeadline(data as JobPost) : null;
}

/** 마감일까지 남은 날과 마감 여부를 붙인다 */
function withDeadline(job: JobPost, today = todayInSeoul()): BoardJob {
  const daysLeft = job.deadline ? daysUntil(job.deadline, today) : null;
  return { ...job, daysLeft, closed: job.is_closed || (daysLeft !== null && daysLeft < 0) };
}
