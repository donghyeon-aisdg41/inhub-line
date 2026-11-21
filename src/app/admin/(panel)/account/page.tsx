// 내 계정: 비밀번호 바꾸기 (대표님께 임시 비밀번호로 계정을 드린 뒤 직접 바꾸는 곳)
import type { Metadata } from "next";
import PasswordForm from "./PasswordForm";
import { Card } from "@/components/ui/Card";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "내 계정" };

export default async function AccountPage() {
  const admin = await requireAdmin();
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-col gap-6 px-4 py-8 md:mx-0 md:px-0 md:py-2">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">내 계정</h1>
        {admin.email && <p className="text-sm text-ink-muted">{admin.email}</p>}
      </div>
      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">비밀번호 변경</h2>
        <PasswordForm />
      </Card>
    </main>
  );
}
