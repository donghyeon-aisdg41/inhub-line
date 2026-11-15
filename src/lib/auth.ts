// 관리자 확인 (서버 전용)
// proxy.ts 는 화면 이동만 막는 1차 확인이다. 관리자 데이터를 읽거나 바꾸는 서버 코드에서는
// 반드시 requireAdmin() 을 다시 불러서 확인한다.
import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Admin = { id: string; email: string | null };

/** 관리자면 정보를, 아니면 null 을 돌려준다 */
export async function getAdmin(): Promise<Admin | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims || claims.app_metadata?.role !== "admin") return null;
  return { id: claims.sub, email: typeof claims.email === "string" ? claims.email : null };
}

/** 관리자가 아니면 로그인 화면으로 보낸다 */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
