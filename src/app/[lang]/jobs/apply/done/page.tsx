// 지원 완료: '결과는 아시안허브가 연락드려요' 안내 + 카카오톡 채널·전화 (지원 결과는 사이트에서 조회하지 않는다)
import type { Metadata } from "next";
import { KakaoContact } from "@/components/layout/KakaoContact";
import { ButtonLink } from "@/components/ui/Button";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { rich } from "@/i18n/rich";
import { SITE_CONTACT } from "@/lib/constants/site";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.jobs.apply.done.metaTitle, robots: { index: false } };
}

export default async function ApplyDonePage() {
  const { m } = await getI18n();
  const t = m.jobs.apply.done;
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-8 px-4 py-10">
      <section className="flex flex-col items-center gap-3 text-center">
        <span
          aria-hidden
          className="flex size-16 items-center justify-center rounded-full bg-brand-soft text-3xl font-bold text-brand-strong"
        >
          ✓
        </span>
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <p className="text-lg">
          {rich(t.result, { contact: <span className="font-bold">{t.resultContact}</span> })}
          <br />
          {t.noResultOnSite}
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">{t.stepsTitle}</h2>
        <ol className="flex flex-col gap-2">
          {t.steps.map((step, index) => (
            <li key={step} className="flex items-center gap-3 rounded-xl bg-surface p-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-strong">
                {index + 1}
              </span>
              <span className="text-base">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
        <p className="text-base">{t.ask}</p>
        <KakaoContact size="lg" className="w-full" />
        <a
          href={`tel:${SITE_CONTACT.phone}`}
          className="inline-flex min-h-14 items-center justify-center rounded-xl border-2 border-line px-6 text-lg font-bold"
        >
          {fmt(m.common.call, { phone: SITE_CONTACT.phone })}
        </a>
      </section>

      <ButtonLink href="/jobs" variant="secondary" size="lg" full>
        {t.more}
      </ButtonLink>
    </main>
  );
}
