/** 사이트 주소 (메일 속 링크, 공유 미리보기 이미지 주소용). Vercel 에서는 실제 주소, 내 컴퓨터에서는 localhost */
export function siteUrl() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}
