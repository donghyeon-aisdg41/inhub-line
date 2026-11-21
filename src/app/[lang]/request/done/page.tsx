// 요청 완료: 다음에 무슨 일이 일어나는지 + 카카오톡 채널·연락처 안내
import type { Metadata } from "next";
import { KakaoContact } from "@/components/layout/KakaoContact";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { SITE_CONTACT } from "@/lib/constants/site";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.request.done.metaTitle };
}

export default async function RequestDonePage() {
  const { m } = await getI18n();
  const t = m.request.done;
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-10">
      <section className="flex flex-col gap-2">
        <p className="text-sm font-bold text-brand">{t.eyebrow}</p>
        <h1 className="text-2xl leading-snug font-bold">{t.title}</h1>
        <p className="text-base text-ink-muted">{t.body}</p>
      </section>

      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">{t.stepsTitle}</h2>
        <ol className="flex flex-col gap-3">
          {t.steps.map((step, index) => (
            <li key={step} className="flex items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-strong">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">{t.urgentTitle}</h2>
        <div className="flex flex-wrap gap-2">
          <KakaoContact />
          <a
            href={`tel:${SITE_CONTACT.phone}`}
            className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-4 font-bold text-ink"
          >
            {fmt(m.common.callShort, { phone: SITE_CONTACT.phone })}
          </a>
        </div>
      </Card>

      <ButtonLink href="/" variant="secondary" size="lg">
        {m.common.backHome}
      </ButtonLink>
    </main>
  );
}
