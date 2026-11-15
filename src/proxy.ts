// Next.js 16의 Proxy (예전 이름: Middleware)
// 화면 이동 전 단계의 '1차 확인'이다. 실제 데이터 보호는 Supabase RLS가 맡는다.
import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // 정적 파일과 이미지는 건너뛴다
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
