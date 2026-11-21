// 메인: 소개 문구 + 기관용(초록)·강사용(주황) 입구 카드 + 아시안허브 소개(ABOUT) + 문의
// 디자인: 조원 'inhub 중간체크' 메인 화면
import Link from "next/link";
import { SITE_CONTACT } from "@/lib/constants/site";

const ENTRANCES = [
  {
    href: "/find",
    label: "기관·학교",
    title: "강사·수업",
    titleEm: "찾기",
    description: "몇 가지 질문에 답하고 맞춤 강사 추천받기",
    cta: "강사·수업 찾기",
    tone: "bg-green",
    ctaTone: "text-green",
    tilt: "-2.4deg",
  },
  {
    href: "/jobs",
    label: "이주민 강사",
    title: "일자리",
    titleEm: "찾기",
    description: "공고를 보고 지원하면 아시안허브가 연락드려요",
    cta: "일자리 찾기",
    tone: "bg-orange",
    ctaTone: "text-orange",
    tilt: "2.4deg",
  },
] as const;

const ABOUT_TILES = [
  { title: "이주민 전문가 양성", body: "모국어와 문화를 살린 강사·그림책 작가 활동 지원" },
  { title: "다문화 교육 연결", body: "학교 방과후 수업, 다문화 축제 등 교육 현장 연결" },
  { title: "통·번역", body: "이주민 전문가와 함께하는 통·번역 서비스" },
] as const;

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="px-4 pt-9 pb-6 sm:pt-12">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto mb-7 max-w-3xl text-center">
            <h1 className="text-[clamp(26px,5.6vw,50px)] leading-[1.25] font-extrabold tracking-[-0.05em] text-balance">
              우리 기관에 꼭 맞는
              <span className="block text-green">이주민 강사를 찾아보세요</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed tracking-[-0.035em] text-ink-muted sm:text-base">
              몇 가지 질문에 답하면 수업과 강사를 추천해 드려요.
              <br className="hidden sm:inline" /> 이주민 강사는 공고를 보고 지원하면 아시안허브가 연락드려요.
            </p>
          </div>

          <div className="mx-auto grid max-w-[968px] gap-3 sm:grid-cols-2 sm:gap-[22px]" aria-label="이용하실 분을 골라 주세요">
            {ENTRANCES.map((e) => (
              <Link
                key={e.href}
                href={e.href}
                style={{ ["--tilt" as string]: e.tilt }}
                className={`home-entry relative flex min-h-[185px] flex-col items-start overflow-hidden rounded-[22px] px-6 py-[22px] text-on-brand sm:min-h-[244px] sm:rounded-[26px] sm:px-8 sm:py-[26px] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink ${e.tone}`}
              >
                <span className="mb-2 text-xs font-bold tracking-[0.08em] sm:mb-3 sm:text-[13px]">{e.label}</span>
                <span className="text-[27px] leading-tight font-extrabold tracking-[-0.055em] sm:text-[32px]">
                  {e.title} {e.titleEm}
                </span>
                <span className="mt-2 mb-4 text-sm leading-relaxed sm:mt-3 sm:mb-[22px] sm:text-[15px]">{e.description}</span>
                <span
                  className={`mt-auto inline-flex min-h-11 items-center gap-6 rounded-full bg-on-brand px-5 text-sm font-bold sm:min-h-[46px] sm:px-[23px] sm:text-[15px] ${e.ctaTone}`}
                >
                  {e.cta}
                  <svg
                    className="home-entry-arrow size-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden
                  >
                    <path d="M4 12h15M13 5l7 7-7 7" />
                  </svg>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-6 px-4 pt-4">
        <Link
          href="/activities"
          className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-surface px-5 py-4 hover:border-green"
        >
          <span className="flex flex-col gap-0.5">
            <span className="text-xs font-bold text-green">수업 현장</span>
            <span className="font-bold">강사들이 다녀온 수업, 사진과 후기로 먼저 보세요</span>
          </span>
          <span aria-hidden className="text-xl text-ink-muted transition-transform group-hover:translate-x-1 group-hover:text-green">
            →
          </span>
        </Link>

        <section className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6" aria-labelledby="about-title">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-ink-muted">ABOUT</span>
            <h2 id="about-title" className="text-xl font-extrabold">
              아시안허브를 소개해요
            </h2>
            <p className="text-[15px] leading-relaxed text-ink-muted">
              아시안허브는 2013년 설립된 다문화 전문 사회적기업이에요. 이주민의 언어와 문화적 다양성을 강점으로 발굴하고,
              교육과 일자리 창출을 통해 한국 사회에서 전문가로 성장할 수 있도록 지원해요. InHub는 이러한 가치를 이어
              이주민과 교육기관을 연결하고, 함께 성장하는 기회를 만들어가는 서비스예요.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {ABOUT_TILES.map((t) => (
              <div key={t.title} className="flex flex-col gap-1 rounded-[10px] bg-raised p-4">
                <b>{t.title}</b>
                <span className="text-sm text-ink-muted">{t.body}</span>
              </div>
            ))}
          </div>
          <a
            href="https://asianhub.kr"
            target="_blank"
            rel="noopener noreferrer"
            className="w-fit text-sm text-pink underline-offset-2 hover:underline"
          >
            아시안허브 홈페이지 (asianhub.kr)
          </a>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-5 py-4">
          <span className="text-sm">강사로 등록하고 싶거나 궁금한 점이 있으면 아시안허브에 문의해 주세요</span>
          <a
            href={`tel:${SITE_CONTACT.phone}`}
            className="inline-flex min-h-11 items-center rounded-[10px] bg-pink px-5 text-sm font-bold whitespace-nowrap text-[#211522] hover:shadow-[0_0_10px_#f6bffa38,0_0_24px_#f6bffa1f]"
          >
            전화 문의 {SITE_CONTACT.phone}
          </a>
        </section>
      </div>
    </main>
  );
}
