import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "관리자 로그인",
  robots: { index: false },
};

// 회원가입 화면은 만들지 않는다. 관리자 계정은 Supabase 대시보드에서 직접 만든다.
export default function AdminLoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-12">
      <Card className="flex flex-col gap-6 p-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">관리자 로그인</h1>
          <p className="text-sm text-ink-muted">아시안허브 관리자만 들어갈 수 있어요.</p>
        </div>
        <LoginForm />
      </Card>
    </main>
  );
}
