// 없는 공고 주소로 들어왔거나, 관리자가 숨긴 공고일 때
import { ButtonLink } from "@/components/ui/Button";
import { getI18n } from "@/i18n/server";

export default async function JobNotFound() {
  const { m } = await getI18n();
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col items-center gap-3 px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">{m.jobs.notFound.title}</h1>
      <p className="text-base text-ink-muted">{m.jobs.notFound.body}</p>
      <ButtonLink href="/jobs" size="lg" className="mt-3">
        {m.jobs.notFound.cta}
      </ButtonLink>
    </main>
  );
}
