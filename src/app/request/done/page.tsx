// 요청 완료: 다음에 무슨 일이 일어나는지 + 오픈채팅·연락처 안내
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SITE_CONTACT } from "@/lib/constants/site";

export const metadata: Metadata = { title: "요청 완료" };

const NEXT_STEPS = [
  "아시안허브가 요청 내용을 확인해요",
  "강사의 일정과 조건을 맞춰 봐요",
  "남겨 주신 연락처로 연락드려요",
] as const;

export default function RequestDonePage() {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-6 px-4 py-10">
      <section className="flex flex-col gap-2">
        <p className="text-sm font-bold text-brand">요청 완료</p>
        <h1 className="text-2xl leading-snug font-bold">강의 요청을 보냈어요</h1>
        <p className="text-base text-ink-muted">보내 주셔서 감사해요. 확인하는 대로 연락드릴게요.</p>
      </section>

      <Card className="flex flex-col gap-4">
        <h2 className="text-lg font-bold">이렇게 진행돼요</h2>
        <ol className="flex flex-col gap-3">
          {NEXT_STEPS.map((step, index) => (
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
        <h2 className="text-lg font-bold">급하게 문의할 게 있으신가요?</h2>
        <div className="flex flex-wrap gap-2">
          <a
            href={SITE_CONTACT.openChatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-xl bg-[#FEE500] px-4 font-bold text-[#191919]"
          >
            오픈채팅으로 문의하기
          </a>
          <a
            href={`tel:${SITE_CONTACT.phone}`}
            className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-4 font-bold text-ink"
          >
            전화 {SITE_CONTACT.phone}
          </a>
        </div>
      </Card>

      <ButtonLink href="/" variant="secondary" size="lg">
        처음 화면으로
      </ButtonLink>
    </main>
  );
}
