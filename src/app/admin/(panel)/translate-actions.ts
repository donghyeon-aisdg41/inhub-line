"use server";

// 대시보드 '번역 채우기' 버튼: 아직 번역이 없거나 원문이 바뀐 강사·공고·수업 현장 글을 한꺼번에 자동 번역
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { translateMissing, translationEnabled } from "@/lib/translate";

export async function fillTranslations() {
  await requireAdmin();
  if (!translationEnabled()) redirect("/admin?translated=nokey");

  const supabase = await createClient();
  let counts;
  try {
    counts = await translateMissing(supabase);
  } catch (e) {
    console.error("[translate] 번역 채우기 실패:", e);
    redirect("/admin?translated=error");
  }
  updateTag("instructors");
  updateTag("jobs");
  redirect(`/admin?translated=${counts.done}-${counts.same}-${counts.failed}`);
}
