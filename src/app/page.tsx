// 메인: 서비스 소개 + 기관용·강사용 입구 2개
import Link from "next/link";

const ENTRANCES = [
  {
    href: "/find",
    who: "기관·학교·도서관",
    title: "강사를 찾아요",
    description: "몇 가지 질문에 답하면 우리 수업에 맞는 이주민 강사를 추천해 드려요.",
    cta: "맞춤 강사 찾기",
    tone: "bg-brand text-white",
    ctaTone: "bg-white text-brand-strong",
  },
  {
    href: "/jobs",
    who: "이주민 강사",
    title: "일자리를 찾아요",
    description: "수업 공고를 보고 바로 지원할 수 있어요. 회원가입은 필요 없어요.",
    cta: "일자리 보기",
    tone: "bg-surface text-ink border-2 border-accent",
    ctaTone: "bg-accent text-white",
  },
] as const;

const STEPS = [
  "질문에 답하고 강사를 골라요",
  "아시안허브에 강의를 요청해요",
  "아시안허브가 확인하고 연락드려요",
] as const;

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-screen-md flex-col gap-10 px-4 py-8">
      <section className="flex flex-col gap-3">
        <p className="text-sm font-bold text-brand">아시안허브 이주민 강사 연결</p>
        <h1 className="text-3xl leading-tight font-bold">
          세계 여러 나라의 문화를
          <br />
          직접 만나는 수업
        </h1>
        <p className="text-base text-ink-muted">
          InHub는 아시안허브 소속 이주민 강사와 수업이 필요한 기관을 이어 드려요.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2" aria-label="이용하실 분을 골라 주세요">
        {ENTRANCES.map((entrance) => (
          <Link
            key={entrance.href}
            href={entrance.href}
            className={`group flex flex-col gap-3 rounded-2xl p-6 shadow-sm transition-transform hover:-translate-y-0.5 ${entrance.tone}`}
          >
            <span className="text-sm font-medium opacity-80">{entrance.who}</span>
            <span className="text-2xl font-bold">{entrance.title}</span>
            <span className="text-base opacity-90">{entrance.description}</span>
            <span
              className={`mt-2 inline-flex min-h-12 items-center justify-center rounded-xl px-4 text-lg font-bold ${entrance.ctaTone}`}
            >
              {entrance.cta} →
            </span>
          </Link>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">기관은 이렇게 이용해요</h2>
        <ol className="flex flex-col gap-3">
          {STEPS.map((step, index) => (
            <li key={step} className="flex items-center gap-3 rounded-xl bg-surface p-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-strong">
                {index + 1}
              </span>
              <span className="text-base">{step}</span>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
