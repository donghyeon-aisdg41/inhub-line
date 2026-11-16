"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error?: string; email?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "이메일과 비밀번호를 모두 입력해 주세요.", email };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error?.code === "email_not_confirmed") {
    return { error: "이메일 인증이 끝나지 않은 계정이에요. Supabase에서 계정을 확인(Confirm)해 주세요.", email };
  }
  if (error || !data.user) {
    return { error: "이메일 또는 비밀번호가 맞지 않아요.", email };
  }

  // 로그인은 됐지만 관리자로 지정되지 않은 계정이면 바로 로그아웃시킨다
  if (data.user.app_metadata?.role !== "admin") {
    await supabase.auth.signOut();
    return { error: "관리자 권한이 없는 계정이에요. 아시안허브에 문의해 주세요.", email };
  }

  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
