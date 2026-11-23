"use server";

// '오늘 할 일'(대시보드)에서 쓰는 동작: 강의 요청·지원을 '연락 완료'로 한 번에 바꾸기
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { isUuid } from "@/lib/data/instructors";
import { createClient } from "@/lib/supabase/server";

const TABLES = { request: "lecture_requests", application: "applications" } as const;

export async function markContacted(formData: FormData) {
  await requireAdmin();
  const kind = String(formData.get("kind") ?? "");
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").slice(0, 60);
  if (!(kind in TABLES) || !isUuid(id)) redirect("/admin");

  const supabase = await createClient();
  const { error } = await supabase
    .from(TABLES[kind as keyof typeof TABLES])
    .update({ status: "contacted" })
    .eq("id", id)
    .eq("status", "received"); // 이미 다른 상태로 바꿨다면 건드리지 않는다
  if (error) throw new Error(`바꾸지 못했어요: ${error.message}`);

  redirect(`/admin?done=${encodeURIComponent(name)}`);
}
