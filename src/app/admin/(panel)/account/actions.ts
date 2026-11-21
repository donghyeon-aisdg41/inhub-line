"use server";

import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type PasswordState = { attempt?: number; ok?: boolean; error?: string };

const MIN_LENGTH = 8;

/** 비밀번호 변경: 지금 비밀번호를 한 번 더 확인한 뒤 바꾼다 */
export async function changePassword(prev: PasswordState, formData: FormData): Promise<PasswordState> {
  const attempt = (prev.attempt ?? 0) + 1;
  const admin = await requireAdmin();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!current || !next || !confirm) return { attempt, error: "세 칸을 모두 입력해 주세요." };
  if (next.length < MIN_LENGTH) return { attempt, error: `새 비밀번호는 ${MIN_LENGTH}자 이상으로 정해 주세요.` };
  if (next !== confirm) return { attempt, error: "새 비밀번호 두 칸이 서로 달라요." };
  if (next === current) return { attempt, error: "지금 비밀번호와 다른 비밀번호로 정해 주세요." };
  if (!admin.email) return { attempt, error: "계정 정보를 확인하지 못했어요. 다시 로그인해 주세요." };

  const supabase = await createClient();

  // 다른 사람이 켜 둔 화면에서 바꾸지 못하도록 지금 비밀번호를 확인한다
  const { error: checkError } = await supabase.auth.signInWithPassword({ email: admin.email, password: current });
  if (checkError) return { attempt, error: "지금 비밀번호가 맞지 않아요." };

  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) {
    if (error.code === "weak_password") return { attempt, error: "너무 쉬운 비밀번호예요. 숫자와 글자를 섞어 주세요." };
    return { attempt, error: `바꾸지 못했어요: ${error.message}` };
  }
  return { attempt, ok: true };
}
