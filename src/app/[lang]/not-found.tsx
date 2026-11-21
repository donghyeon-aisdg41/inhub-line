// '찾을 수 없는 페이지' 안내 (주소가 틀렸을 때). 공고·강사는 각자 not-found.tsx 가 따로 있다.
import { ButtonLink } from "@/components/ui/Button";
import { getI18n } from "@/i18n/server";

export default async function NotFound() {
  const { m } = await getI18n();
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col items-center gap-3 px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">{m.notFound.title}</h1>
      <p className="text-base text-ink-muted">{m.notFound.body}</p>
      <ButtonLink href="/" size="lg" className="mt-3">
        {m.common.backHome}
      </ButtonLink>
    </main>
  );
}
