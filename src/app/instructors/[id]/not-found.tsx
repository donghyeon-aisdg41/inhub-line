// 없는 강사 주소로 들어왔거나, 관리자가 비공개로 바꾼 강사일 때
import { ButtonLink } from "@/components/ui/Button";

export default function InstructorNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col items-center gap-3 px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">강사 정보를 찾을 수 없어요</h1>
      <p className="text-base text-ink-muted">주소가 잘못되었거나, 지금은 소개하지 않는 강사예요.</p>
      <ButtonLink href="/find" size="lg" className="mt-3">
        맞춤 강사 찾기
      </ButtonLink>
    </main>
  );
}
