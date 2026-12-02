// 둘러보기용 강사 목록: 공개 강사 + 수업 현장(활동) 수.
// 순서는 들어올 때마다 섞는다: 수업 현장이 적거나 새로 온 강사도 공평하게 앞에 나오도록.
import "server-only";
import { connection } from "next/server";
import { listPublicActivities } from "@/lib/data/activities";
import { listPublicInstructors, type PublicInstructor } from "@/lib/data/public-instructors";

export type BrowseInstructor = PublicInstructor & {
  activityCount: number;
  /** 강사 사진이 없으면 대신 보여줄 수업 현장 사진 */
  coverPath: string | null;
};

export async function listBrowseInstructors(): Promise<BrowseInstructor[]> {
  // 방문할 때마다 다른 순서를 만들려면, 미리 그려 두지 말고 요청이 올 때 섞어야 한다
  await connection();
  const [instructors, activities] = await Promise.all([listPublicInstructors(), listPublicActivities()]);
  const stats = new Map<string, { count: number; cover: string | null }>();
  for (const a of activities) {
    const s = stats.get(a.instructor_id) ?? { count: 0, cover: a.photo_paths[0] ?? null };
    s.count += 1;
    stats.set(a.instructor_id, s);
  }
  return shuffle(
    instructors.map((i) => ({ ...i, activityCount: stats.get(i.id)?.count ?? 0, coverPath: stats.get(i.id)?.cover ?? null })),
  );
}

/** 카드 섞기 (모든 순서가 같은 확률로 나온다) */
function shuffle<T>(list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
