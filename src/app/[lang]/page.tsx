// 메인: 소개 문구 + 기관용(초록)·강사용(주황) 입구 카드 + 둘러보기(분야·나라·추천 강사·수업 현장) + 아시안허브 소개(ABOUT) + 문의
// 디자인: 조원 'inhub 중간체크' 메인 화면
import { Suspense } from "react";
import Link from "@/i18n/Link";
import BackToTop from "./BackToTop";
import { ActivityRow, FieldGrid, InstructorRows, RowSkeleton } from "./HomeBrowse";
import { TutorialAutoOpen } from "@/components/layout/Tutorial";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { SITE_CONTACT } from "@/lib/constants/site";

/** ABOUT 주요 사업 4칸 아이콘 (이주민 전문가 양성, 문화다양성 교육, 통·번역, 콘텐츠·출판 순서) */
const ABOUT_ICONS = ["🎓", "🌏", "💬", "📚"];

const ENTRANCES = [
  { href: "/find", key: "find", tone: "bg-green", ctaTone: "text-green", tilt: "-2.4deg" },
  { href: "/jobs", key: "jobs", tone: "bg-orange", ctaTone: "text-orange", tilt: "2.4deg" },
] as const;

export default async function Home() {
  const { m } = await getI18n();
  const h = m.home;

  return (
    <main data-page="home" className="flex flex-1 flex-col">
      {/* 처음 온 사람에게 사용 방법 안내 */}
      <TutorialAutoOpen />
      {/* 끝까지 내렸을 때 한 번에 맨 위로 */}
      <BackToTop label={h.backToTop} />
      <section className="px-4 pt-9 pb-6 sm:pt-12">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto mb-7 max-w-3xl text-center">
            <h1 className="text-[clamp(26px,5.6vw,50px)] leading-[1.25] font-extrabold tracking-[-0.05em] text-balance">
              {h.heroTitle}
              <span className="block">{h.heroTitleEm}</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed tracking-[-0.035em] text-ink-muted sm:text-base">
              {h.heroDesc}
              <br className="hidden sm:inline" /> {h.heroDesc2}
            </p>
          </div>

          <div className="mx-auto grid max-w-[968px] gap-3 sm:grid-cols-2 sm:gap-[22px]" aria-label={h.entriesLabel}>
            {ENTRANCES.map((e) => {
              const t = h[e.key];
              return (
                <Link
                  key={e.href}
                  href={e.href}
                  style={{ ["--tilt" as string]: e.tilt }}
                  className={`home-entry relative flex min-h-[185px] flex-col items-start overflow-hidden rounded-[22px] px-6 py-[22px] text-on-brand sm:min-h-[244px] sm:rounded-[26px] sm:px-8 sm:py-[26px] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink ${e.tone}`}
                >
                  <span className="mb-2 text-xs font-bold tracking-[0.08em] sm:mb-3 sm:text-[13px]">{t.label}</span>
                  <span className="text-[27px] leading-tight font-extrabold tracking-[-0.055em] sm:text-[32px]">
                    {t.title} {t.titleEm}
                  </span>
                  <span className="mt-2 mb-4 text-sm leading-relaxed sm:mt-3 sm:mb-[22px] sm:text-[15px]">{t.description}</span>
                  <span
                    className={`mt-auto inline-flex min-h-11 items-center gap-6 rounded-full bg-on-brand px-5 text-sm font-bold sm:min-h-[46px] sm:px-[23px] sm:text-[15px] ${e.ctaTone}`}
                  >
                    {t.cta}
                    <svg
                      className="home-entry-arrow size-5 rtl:-scale-x-100"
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
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-10 px-4 pt-4">
        {/* 질문 없이 바로 둘러보기 (숨고 첫 화면 참고) */}
        <FieldGrid />
        <Suspense fallback={<RowSkeleton />}>
          <InstructorRows />
        </Suspense>
        <Suspense fallback={<RowSkeleton />}>
          <ActivityRow />
        </Suspense>

        <section className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6" aria-labelledby="about-title">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-ink-muted">ABOUT</span>
            <h2 id="about-title" className="text-2xl font-extrabold tracking-tight">
              {h.aboutTitle}
            </h2>
            {/* 슬로건: 제목 바로 아래 따옴표 + 굵은 글씨 (제목보다 작게 해서 구분) */}
            <p className="mt-2 text-[17px] leading-snug font-bold break-keep text-ink">“{h.aboutTagline}”</p>
            <p className="text-[15px] leading-relaxed break-keep text-ink-muted">{h.aboutBody}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {h.aboutTiles.map((t, index) => (
              <div key={t.title} className="flex gap-3 rounded-[10px] bg-raised p-4">
                <span aria-hidden className="text-2xl leading-none">
                  {ABOUT_ICONS[index]}
                </span>
                <div className="flex flex-col gap-1">
                  <b>{t.title}</b>
                  <span className="text-sm break-keep text-ink-muted">{t.body}</span>
                </div>
              </div>
            ))}
          </div>
          <a
            href="https://asianhub.kr"
            target="_blank"
            rel="noopener noreferrer"
            className="w-fit text-sm text-pink underline-offset-2 hover:underline"
          >
            {h.homepage}
          </a>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-5 py-4">
          <span className="text-sm">{h.contact}</span>
          <a
            href={`tel:${SITE_CONTACT.phone}`}
            className="inline-flex min-h-11 items-center rounded-[10px] bg-hub px-5 text-sm font-bold whitespace-nowrap text-on-brand hover:brightness-95"
          >
            {fmt(h.contactButton, { phone: SITE_CONTACT.phone })}
          </a>
        </section>
      </div>
    </main>
  );
}
