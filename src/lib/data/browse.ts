// 둘러보기용 강사 목록: 공개 강사 + 수업 현장(활동) 수. 수업 현장이 많은 강사가 앞에 온다.
import "server-only";
import { listPublicActivities } from "@/lib/data/activities";
import { listPublicInstructors, type PublicInstructor } from "@/lib/data/public-instructors";

export type BrowseInstructor = PublicInstructor & {
  activityCount: number;
  /** 강사 사진이 없으면 대신 보여줄 수업 현장 사진 */
  coverPath: string | null;
};

export async function listBrowseInstructors(): Promise<BrowseInstructor[]> {
  const [instructors, activities] = await Promise.all([listPublicInstructors(), listPublicActivities()]);
  const stats = new Map<string, { count: number; cover: string | null }>();
  for (const a of activities) {
    const s = stats.get(a.instructor_id) ?? { count: 0, cover: a.photo_paths[0] ?? null };
    s.count += 1;
    stats.set(a.instructor_id, s);
  }
  return instructors
    .map((i) => ({ ...i, activityCount: stats.get(i.id)?.count ?? 0, coverPath: stats.get(i.id)?.cover ?? null }))
    .sort((a, b) => b.activityCount - a.activityCount); // 같으면 원래 순서(최근 수정 순) 유지
}
