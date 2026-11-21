// 공유용 강사 프로필 카드 이미지 (1080×1350 PNG). 주소: /instructors/<id>/card
// 강사 상세의 '프로필 공유' 버튼이 이 이미지를 받아서 휴대폰 공유창(카카오톡 등)으로 보낸다.
import { isLocale, localizePath } from "@/i18n/config";
import { listPublicActivities } from "@/lib/data/activities";
import { getPublicInstructor } from "@/lib/data/public-instructors";
import { renderProfileCard } from "@/lib/profile-card";
import { siteUrl } from "@/lib/site-url";

export async function GET(_request: Request, { params }: RouteContext<"/[lang]/instructors/[id]/card">) {
  const { lang, id } = await params;
  const [instructor, activities] = await Promise.all([getPublicInstructor(id), listPublicActivities(id)]);
  if (!instructor) return new Response("Not found", { status: 404 });

  const locale = isLocale(lang) ? lang : "ko";
  const image = await renderProfileCard({
    instructor,
    activityCount: activities.length,
    profileUrl: siteUrl() + localizePath(locale, `/instructors/${id}`),
    variant: "portrait",
  });
  // 프로필이 바뀌면 카드도 바뀌어야 하므로 짧게만 캐시한다
  image.headers.set("Cache-Control", "public, max-age=300");
  return image;
}
