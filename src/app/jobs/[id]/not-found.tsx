// 없는 공고 주소로 들어왔거나, 관리자가 숨긴 공고일 때
import { ButtonLink } from "@/components/ui/Button";

export default function JobNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col items-center gap-3 px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">공고를 찾을 수 없어요</h1>
      <p className="text-base text-ink-muted">주소가 잘못되었거나, 지금은 볼 수 없는 공고예요.</p>
      <ButtonLink href="/jobs" size="lg" className="mt-3">
        일자리 목록으로
      </ButtonLink>
    </main>
  );
}
