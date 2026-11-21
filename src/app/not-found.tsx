// 사이트 전체의 '찾을 수 없는 페이지' 안내 (주소가 틀렸을 때). 공고는 jobs/[id]/not-found.tsx 가 따로 있다.
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col items-center gap-3 px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">페이지를 찾을 수 없어요</h1>
      <p className="text-base text-ink-muted">주소가 잘못되었거나, 지금은 볼 수 없는 페이지예요.</p>
      <ButtonLink href="/" size="lg" className="mt-3">
        처음 화면으로
      </ButtonLink>
    </main>
  );
}
