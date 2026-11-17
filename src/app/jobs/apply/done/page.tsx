// 지원 완료: '결과는 아시안허브가 연락드려요' 안내 + 오픈채팅·전화 (지원 결과는 사이트에서 조회하지 않는다)
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { SITE_CONTACT } from "@/lib/constants/site";

export const metadata: Metadata = { title: "지원 완료", robots: { index: false } };

const NEXT_STEPS = [
  "아시안허브가 지원 내용을 확인해요.",
  "써 주신 전화번호로 아시안허브가 연락드려요.",
  "수업 날짜와 내용을 함께 정해요.",
] as const;

export default function ApplyDonePage() {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col gap-8 px-4 py-10">
      <section className="flex flex-col items-center gap-3 text-center">
        <span
          aria-hidden
          className="flex size-16 items-center justify-center rounded-full bg-brand-soft text-3xl font-bold text-brand-strong"
        >
          ✓
        </span>
        <h1 className="text-2xl font-bold">지원이 끝났어요</h1>
        <p className="text-lg">
          결과는 <span className="font-bold">아시안허브가 전화로 연락</span>드려요.
          <br />
          사이트에서는 결과를 볼 수 없어요.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">이제 이렇게 진행돼요</h2>
        <ol className="flex flex-col gap-2">
          {NEXT_STEPS.map((step, index) => (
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
        <p className="text-base">궁금한 점이 있거나 연락이 오지 않으면 편하게 물어보세요.</p>
        <a
          href={SITE_CONTACT.openChatUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-14 items-center justify-center rounded-xl bg-[#FEE500] px-6 text-lg font-bold text-[#191919]"
        >
          오픈채팅으로 물어보기
        </a>
        <a
          href={`tel:${SITE_CONTACT.phone}`}
          className="inline-flex min-h-14 items-center justify-center rounded-xl border-2 border-line px-6 text-lg font-bold"
        >
          전화하기 {SITE_CONTACT.phone}
        </a>
      </section>

      <ButtonLink href="/jobs" variant="secondary" size="lg" full>
        다른 공고 더 보기
      </ButtonLink>
    </main>
  );
}
