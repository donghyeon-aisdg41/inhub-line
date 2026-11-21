// 강사 상세 주소를 카카오톡 등에 보낼 때 보이는 미리보기 이미지 (1200×630)
import { getPublicInstructor } from "@/lib/data/public-instructors";
import { listPublicActivities } from "@/lib/data/activities";
import { LANDSCAPE, renderProfileCard } from "@/lib/profile-card";
import { siteUrl } from "@/lib/site-url";

export const alt = "InHub 강사 프로필";
export const size = LANDSCAPE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params;
  const [instructor, activities] = await Promise.all([getPublicInstructor(id), listPublicActivities(id)]);
  if (!instructor) return new Response("Not found", { status: 404 });
  return renderProfileCard({
    instructor,
    activityCount: activities.length,
    profileUrl: `${siteUrl()}/instructors/${id}`,
    variant: "landscape",
  });
}
