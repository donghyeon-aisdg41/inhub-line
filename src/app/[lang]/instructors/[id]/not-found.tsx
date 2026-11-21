// 없는 강사 주소로 들어왔거나, 관리자가 비공개로 바꾼 강사일 때
import { ButtonLink } from "@/components/ui/Button";
import { getI18n } from "@/i18n/server";

export default async function InstructorNotFound() {
  const { m } = await getI18n();
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col items-center gap-3 px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">{m.instructor.notFoundTitle}</h1>
      <p className="text-base text-ink-muted">{m.instructor.notFoundBody}</p>
      <ButtonLink href="/find" size="lg" className="mt-3">
        {m.instructor.notFoundCta}
      </ButtonLink>
    </main>
  );
}
