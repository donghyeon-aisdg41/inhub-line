"use client";

// 처음 방문 안내 (3단계)
//   1) 국적 고르기 → 그 나라 언어로 사이트가 바뀐다 (🇻🇳 → 베트남어, 🇲🇽 → 스페인어 …)
//   2) 사용 방법 4장 (좌우로 넘기기, 고른 언어로)
//   3) 한눈에 보기: 메인 화면 전체를 작게 줄여 보여주고, 옆에 휜 화살표로 기능을 짧게 소개 (마지막 화면)
// - 메인 화면의 <TutorialAutoOpen /> 이 '아직 안 본 사람'에게 띄운다 (이 기기의 localStorage 에 기억)
// - 하단 '사용 방법 보기'(<TutorialOpenButton />)로 2)·3)을 다시 볼 수 있다
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/i18n/client";
import { LOCALE_NAMES, optionName, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { COUNTRIES, FIELDS } from "@/lib/constants/options";
import { FIELD_ICONS, flagEmoji } from "@/lib/flags";

const SEEN_KEY = "inhub-tutorial-seen";
const LANG_KEY = "inhub-language-chosen";
const OPEN_EVENT = "inhub:tutorial-open";

type Stage = "language" | "slides" | "coach";

const openTutorial = (stage: Stage = "slides") => window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: stage }));

function readFlag(key: string) {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return true; // 저장소를 못 쓰면(사생활 보호 모드 등) 매번 뜨지 않게 '이미 봤음'으로 본다
  }
}

function setFlag(key: string) {
  try {
    localStorage.setItem(key, "1");
  } catch {
    // 기억하지 못해도 진행은 된다
  }
}

/** 국적 → 그 나라 사람이 편한 언어 */
const COUNTRY_LOCALE: Record<string, Locale> = {
  KR: "ko",
  TW: "zh-tw",
  RU: "ru",
  MY: "ms",
  MX: "es",
  MA: "ar",
  MN: "mn",
  MM: "my",
  BD: "bn",
  VN: "vi",
  BO: "es",
  HN: "es",
  UZ: "uz",
  EG: "ar",
  JP: "ja",
  CN: "zh",
  KH: "km",
  KG: "ky",
  TH: "th",
  TR: "tr",
  PE: "es",
  PH: "fil",
};

/** 메인 화면에 둔다: 처음 온 사람에게 (국적 → 사용 방법 → 화살표) 순서로 연다 */
export function TutorialAutoOpen() {
  useEffect(() => {
    if (readFlag(SEEN_KEY)) return;
    const stage: Stage = readFlag(LANG_KEY) ? "slides" : "language";
    const timer = setTimeout(() => openTutorial(stage), 400);
    return () => clearTimeout(timer);
  }, []);
  return null;
}

/** 하단 '사용 방법 보기' 버튼 */
export function TutorialOpenButton({ className }: { className?: string }) {
  const { m } = useI18n();
  return (
    <button type="button" onClick={() => openTutorial("slides")} className={className}>
      {m.tutorial.open}
    </button>
  );
}

/** 안내 창. 방문자 화면 바탕(layout)에 하나만 둔다. */
export default function Tutorial() {
  const [stage, setStage] = useState<Stage | null>(null);

  useEffect(() => {
    const onOpen = (e: Event) => setStage((e as CustomEvent<Stage>).detail ?? "slides");
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  // 열려 있는 동안 뒤 화면 스크롤 막기
  useEffect(() => {
    if (!stage) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [stage]);

  function finish() {
    setFlag(SEEN_KEY);
    setStage(null);
  }

  if (stage === "language") return <LanguageStep onSameLanguage={() => setStage("slides")} onLeave={() => setStage(null)} />;
  if (stage === "slides")
    return (
      <SlidesStep
        onSkip={finish}
        onDone={() => {
          setFlag(SEEN_KEY);
          setStage("coach");
        }}
      />
    );
  if (stage === "coach") return <Overview onDone={finish} />;
  return null;
}

/* ---------- 1) 국적 고르기 ---------- */

function LanguageStep({ onSameLanguage, onLeave }: { onSameLanguage: () => void; onLeave: () => void }) {
  const { locale, m } = useI18n();
  const t = m.tutorial;
  const router = useRouter();
  const choices = [
    { code: "KR", name: t.korea },
    ...COUNTRIES.map((c) => ({ code: c.value, name: optionName(m.options.countries, c.value) })),
  ];

  function choose(next: Locale) {
    setFlag(LANG_KEY);
    if (next === locale) return onSameLanguage();
    // 그 언어의 메인 화면으로 (proxy 가 고른 언어를 기억). 새 화면에서 사용 방법이 그 언어로 이어진다.
    onLeave();
    router.push(`/${next}`);
  }

  return (
    <Overlay label={t.pickTitle}>
      <div className="flex flex-col gap-1 px-6 pt-6 text-center">
        <span aria-hidden className="text-4xl">🌏</span>
        <h2 className="text-2xl font-extrabold text-green">{t.pickTitle}</h2>
        {locale !== "en" && (
          <p className="text-sm font-bold text-ink-muted" lang="en">
            Where are you from?
          </p>
        )}
        <p className="mt-1 text-sm text-ink-muted">{t.pickSub}</p>
      </div>
      <ul className="grid max-h-[52vh] grid-cols-2 gap-2 overflow-y-auto px-5 py-4">
        {choices.map((c) => {
          const lang = COUNTRY_LOCALE[c.code] ?? "en";
          return (
            <li key={c.code}>
              <button
                type="button"
                onClick={() => choose(lang)}
                className="flex min-h-14 w-full items-center gap-2 rounded-xl border border-line px-3 py-2 text-start hover:border-green"
              >
                <span aria-hidden className="text-2xl">
                  {flagEmoji(c.code)}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-bold">{c.name}</span>
                  <span className="truncate text-xs text-ink-muted" lang={lang}>
                    {LOCALE_NAMES[lang]}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        <li className="col-span-2">
          <button
            type="button"
            onClick={() => choose("en")}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-line px-3 text-sm font-bold hover:border-green"
          >
            🌐 {t.otherCountry} · English
          </button>
        </li>
      </ul>
    </Overlay>
  );
}

/* ---------- 2) 사용 방법 4장 ---------- */

function SlidesStep({ onSkip, onDone }: { onSkip: () => void; onDone: () => void }) {
  const { m } = useI18n();
  const t = m.tutorial;
  const [index, setIndex] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const skipButton = useRef<HTMLButtonElement>(null);
  const last = index === t.slides.length - 1;

  useEffect(() => {
    skipButton.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onSkip();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSkip]);

  function goTo(i: number) {
    const box = scroller.current;
    if (!box) return;
    const rtl = getComputedStyle(box).direction === "rtl";
    box.scrollTo({ left: (rtl ? -1 : 1) * i * box.clientWidth, behavior: "smooth" });
  }

  function onScroll() {
    const box = scroller.current;
    if (box) setIndex(Math.round(Math.abs(box.scrollLeft) / box.clientWidth));
  }

  const illustrations: ReactNode[] = [<Welcome key="w" />, <Browse key="b" />, <Chat key="c" />, <Jobs key="j" />];

  return (
    <Overlay label={t.label} onBackdrop={onSkip}>
      <div className="flex items-center justify-between px-5 pt-4">
        <span className="text-sm font-bold text-ink-muted">
          {index + 1} / {t.slides.length}
        </span>
        <button
          ref={skipButton}
          type="button"
          onClick={onSkip}
          className="min-h-11 rounded-lg px-3 text-sm font-medium text-ink-muted hover:text-ink"
        >
          {t.skip}
        </button>
      </div>

      <div ref={scroller} onScroll={onScroll} className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]">
        {t.slides.map((slide, i) => (
          <section
            key={slide.title}
            aria-hidden={i !== index}
            className="flex w-full shrink-0 snap-center flex-col gap-4 px-6 pt-2 pb-4"
          >
            <div className="flex h-56 items-center justify-center rounded-2xl bg-surface p-4">{illustrations[i]}</div>
            <h2 className="text-center text-2xl leading-snug font-extrabold text-green">{slide.title}</h2>
            <p className="text-center text-base leading-relaxed text-ink">{slide.body}</p>
          </section>
        ))}
      </div>

      <div className="flex flex-col gap-4 px-6 pb-6">
        <div className="flex justify-center gap-2">
          {t.slides.map((slide, i) => (
            <button
              key={slide.title}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`${i + 1} / ${t.slides.length}`}
              aria-current={i === index ? "step" : undefined}
              className={cn("h-2.5 rounded-full transition-all", i === index ? "w-6 bg-green" : "w-2.5 bg-line")}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => (last ? onDone() : goTo(index + 1))}
          className="min-h-14 rounded-2xl bg-green text-lg font-bold text-on-brand"
        >
          {last ? t.start : t.next}
        </button>
      </div>
    </Overlay>
  );
}

function Overlay({ label, onBackdrop, children }: { label: string; onBackdrop?: () => void; children: ReactNode }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={(e) => onBackdrop && e.target === e.currentTarget && onBackdrop()}
    >
      <div className="flex w-full max-w-sm flex-col overflow-hidden rounded-3xl border border-line bg-canvas shadow-2xl">
        {children}
      </div>
    </div>
  );
}

/* ---------- 3) 한눈에 보기: 메인 화면 전체를 작게 + 화살표 설명 (튜토리얼 마지막 화면) ---------- */

/** 작게 그린 메인 화면의 원래 폭(px). 실제 휴대폰 화면 폭 정도 */
const MOCK_W = 360;
const GAP = 10;

type Part = { id: string; h: number; node: ReactNode };

function Overview({ onDone }: { onDone: () => void }) {
  const { m } = useI18n();
  const c = m.tutorial.coach;
  const [view, setView] = useState({ w: 0, h: 0 });
  const doneButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const measure = () => setView({ w: window.innerWidth, h: window.innerHeight });
    const frame = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    doneButton.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onDone();
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      window.removeEventListener("keydown", onKey);
    };
  }, [onDone]);

  // 메인 화면을 위에서 아래까지 순서대로 (높이는 작게 그린 화면 기준 px)
  const parts: Part[] = [
    { id: "header", h: 44, node: <MockHeader /> },
    { id: "hero", h: 104, node: <MockHero /> },
    { id: "find", h: 92, node: <MockCard tone="green" /> },
    { id: "jobs", h: 92, node: <MockCard tone="orange" /> },
    { id: "fields", h: 118, node: <MockFields /> },
    { id: "countries", h: 46, node: <MockCountries /> },
    { id: "recommended", h: 160, node: <MockTiles /> },
    { id: "activities", h: 136, node: <MockActivities /> },
    { id: "about", h: 84, node: <MockBox lines={4} /> },
    { id: "footer", h: 92, node: <MockFooter /> },
  ];
  const tops: Record<string, number> = {};
  let y = 0;
  for (const p of parts) {
    tops[p.id] = y;
    y += p.h + GAP;
  }
  const mockH = y - GAP;
  const center = (id: string) => tops[id] + (parts.find((p) => p.id === id)?.h ?? 0) / 2;

  // 화면에 맞게 줄이는 비율: 위아래(제목·버튼 자리 빼고)와 옆(설명 자리 빼고) 모두 들어가게
  const labelW = view.w < 640 ? Math.max(118, view.w - 32 - 28 - MOCK_W * 0.5) : 230;
  const scale = view.w ? Math.min((view.h - 160) / mockH, (view.w - 32 - 28 - labelW) / MOCK_W, 0.75) : 0;

  // 설명과 가리키는 곳 (x 는 작게 그린 화면 안의 위치)
  const notes = [
    { text: c.language, x: MOCK_W - 22, y: 22 },
    { text: c.browse, x: 214, y: 22 },
    { text: c.find, x: MOCK_W - 16, y: center("find") },
    { text: c.jobs, x: MOCK_W - 16, y: center("jobs") },
    { text: c.fields, x: MOCK_W - 16, y: center("fields") },
    { text: c.countries, x: MOCK_W - 16, y: tops.countries + 20 },
    { text: c.activities, x: MOCK_W - 16, y: center("activities") },
    { text: c.footer, x: MOCK_W - 16, y: center("footer") },
  ];
  // 설명끼리 겹치지 않게 아래로 밀기
  const ROW = 54;
  let prev = -Infinity;
  const placed = notes.map((n) => {
    const target = n.y * scale;
    const labelY = Math.max(target, prev + ROW, 14);
    prev = labelY;
    return { ...n, tx: n.x * scale, ty: target, ly: labelY };
  });
  const mockW = MOCK_W * scale;
  const labelX = mockW + 28;
  const boxH = Math.max(mockH * scale, prev + 30);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={c.overviewTitle}
      className="fixed inset-0 z-50 flex flex-col items-center bg-black/90 px-4 pt-4 pb-5 backdrop-blur-sm"
    >
      <div className="flex w-full max-w-3xl items-center justify-between">
        <h2 className="text-xl font-extrabold text-green">{c.overviewTitle}</h2>
        <span className="text-sm font-bold text-ink-muted">✓</span>
      </div>

      {scale > 0 && (
        <div dir="ltr" className="relative mt-3 flex-1" style={{ width: labelX + labelW, height: boxH }}>
          {/* 작게 줄인 메인 화면 */}
          <div
            className="absolute top-0 left-0 overflow-hidden rounded-xl border border-line shadow-2xl"
            style={{ width: mockW, height: mockH * scale }}
          >
            <div
              className="flex flex-col bg-canvas"
              style={{ width: MOCK_W, gap: GAP, transform: `scale(${scale})`, transformOrigin: "top left" }}
            >
              {parts.map((p) => (
                <div key={p.id} style={{ height: p.h }} className="overflow-hidden">
                  {p.node}
                </div>
              ))}
            </div>
          </div>

          {/* 휜 화살표 */}
          <svg className="pointer-events-none absolute inset-0" width={labelX + labelW} height={boxH} aria-hidden>
            <defs>
              <marker id="ov-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill="#ffffff" />
              </marker>
            </defs>
            {placed.map((n, i) => (
              <g key={i}>
                <circle cx={n.tx} cy={n.ty} r="5" fill="none" stroke="#00d936" strokeWidth="2" />
                <path
                  d={`M ${labelX - 6} ${n.ly} C ${labelX - 24} ${n.ly}, ${n.tx + 30} ${n.ty}, ${n.tx + 9} ${n.ty}`}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1.6"
                  markerEnd="url(#ov-arrow)"
                />
              </g>
            ))}
          </svg>

          {/* 설명 */}
          {placed.map((n, i) => (
            <p
              key={i}
              className="absolute text-[13px] leading-snug font-bold text-white sm:text-sm"
              style={{ left: labelX, top: n.ly - 9, width: labelW }}
            >
              {n.text}
            </p>
          ))}
        </div>
      )}

      <button
        ref={doneButton}
        type="button"
        onClick={onDone}
        className="mt-3 min-h-12 w-full max-w-sm shrink-0 rounded-2xl bg-green text-lg font-bold text-on-brand"
      >
        {c.done}
      </button>
    </div>
  );
}

/* 작게 그린 메인 화면의 조각들 (실제 화면을 단순하게 흉내) */

function MockHeader() {
  const { m } = useI18n();
  return (
    <div className="flex h-full items-center justify-between bg-black px-3">
      <span className="text-base font-extrabold">
        <span className="text-white">In</span>
        <span className="text-pink">Hub</span>
      </span>
      <span className="flex items-center gap-3 text-[11px] text-ink-muted">
        <span className="rounded bg-green/15 px-1.5 py-1 text-green">{m.nav.findInstructor}</span>
        <span>{m.nav.findJobs}</span>
        <span className="text-sm text-white">🌐</span>
      </span>
    </div>
  );
}

function MockHero() {
  const { m } = useI18n();
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1 px-4 text-center">
      <p className="text-[19px] leading-tight font-extrabold">{m.home.heroTitle}</p>
      <p className="text-[19px] leading-tight font-extrabold text-green">{m.home.heroTitleEm}</p>
      <span className="mt-1.5 h-1.5 w-3/4 rounded-full bg-line" />
      <span className="h-1.5 w-2/3 rounded-full bg-line" />
    </div>
  );
}

function MockCard({ tone }: { tone: "green" | "orange" }) {
  const { m } = useI18n();
  const t = tone === "green" ? m.home.find : m.home.jobs;
  return (
    <div className={cn("mx-3 flex h-full flex-col gap-1 rounded-2xl px-4 py-3 text-on-brand", tone === "green" ? "bg-green" : "bg-orange")}>
      <span className="text-[10px] font-bold">{t.label}</span>
      <span className="text-lg leading-tight font-extrabold">
        {t.title} {t.titleEm}
      </span>
      <span className="mt-auto w-fit rounded-full bg-on-brand px-3 py-1 text-[10px] font-bold text-white">{t.cta} →</span>
    </div>
  );
}

function MockFields() {
  return (
    <div className="flex h-full flex-col gap-2 px-3">
      <span className="h-2.5 w-1/2 rounded-full bg-line" />
      <div className="grid grid-cols-4 gap-2">
        {[...FIELDS.map((f) => FIELD_ICONS[f.value]), "›"].map((icon, i) => (
          <span key={i} className="flex h-10 items-center justify-center rounded-xl bg-surface text-lg">
            {icon}
          </span>
        ))}
      </div>
    </div>
  );
}

function MockCountries() {
  return (
    <div className="flex h-full flex-col gap-2 px-3">
      <span className="h-2.5 w-1/3 rounded-full bg-line" />
      <div className="flex gap-1.5">
        {["🇻🇳", "🇲🇳", "🇺🇿", "🇹🇭"].map((f) => (
          <span key={f} className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs">
            {f}
          </span>
        ))}
      </div>
    </div>
  );
}

function MockTiles() {
  return (
    <div className="flex h-full flex-col gap-2 px-3">
      <span className="h-2.5 w-2/5 rounded-full bg-line" />
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex w-1/3 flex-col gap-1 rounded-xl bg-surface p-1.5">
            <span className="h-24 rounded-lg bg-raised" />
            <span className="h-1.5 w-3/4 rounded-full bg-line" />
          </div>
        ))}
      </div>
    </div>
  );
}

function MockActivities() {
  return (
    <div className="flex h-full flex-col gap-2 px-3">
      <span className="h-2.5 w-2/5 rounded-full bg-line" />
      <div className="flex gap-2">
        {[0, 1].map((i) => (
          <div key={i} className="flex w-3/5 shrink-0 flex-col gap-1">
            <span className="flex h-20 items-center justify-center rounded-xl bg-raised text-2xl">📷</span>
            <span className="h-1.5 w-4/5 rounded-full bg-line" />
          </div>
        ))}
      </div>
    </div>
  );
}

function MockBox({ lines }: { lines: number }) {
  return (
    <div className="mx-3 flex h-full flex-col justify-center gap-1.5 rounded-xl border border-line bg-surface px-3">
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className="h-1.5 rounded-full bg-line" style={{ width: `${90 - i * 12}%` }} />
      ))}
    </div>
  );
}

function MockFooter() {
  return (
    <div className="flex h-full flex-col gap-1.5 border-t border-line px-3 pt-3">
      <span className="h-2 w-1/3 rounded-full bg-line" />
      <span className="h-1.5 w-2/3 rounded-full bg-raised" />
      <span className="mt-1 w-fit rounded-lg bg-[#FEE500] px-3 py-1.5 text-[10px] font-bold text-[#191919]">KakaoTalk</span>
    </div>
  );
}

/* ---------- 장마다 그림 (실제 화면을 작게 흉내 낸 것) ---------- */

/** 첫 장: 사이트 맨 위 검은 메뉴 줄을 작게 그리고, 🌐 버튼을 화살표로 가리킨다 */
function Welcome() {
  const { m } = useI18n();
  return (
    <div className="flex w-full flex-col gap-1.5">
      {/* 실제 사이트 위쪽 메뉴 모양 */}
      <div className="flex items-center justify-between rounded-xl border border-line bg-black px-3 py-2">
        <span className="text-lg font-extrabold tracking-tight">
          <span className="text-white">In</span>
          <span className="text-pink">Hub</span>
        </span>
        <span className="flex items-center gap-2 text-[10px] text-ink-muted">
          <span>{m.nav.findInstructor}</span>
          <span>{m.nav.findJobs}</span>
          <span className="relative flex size-8 items-center justify-center rounded-full bg-green/15 text-white">
            {/* 반짝이는 동그라미: 여기를 누르세요 */}
            <span aria-hidden className="absolute inset-0 animate-ping rounded-full ring-2 ring-green" />
            <span aria-hidden className="absolute inset-0 rounded-full ring-2 ring-green" />
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
            </svg>
          </span>
        </span>
      </div>

      {/* 🌐 를 가리키는 화살표 + 설명 */}
      <div className="flex flex-col items-end pe-1.5 text-green">
        <svg viewBox="0 0 24 24" className="size-7 animate-bounce" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
          <path d="M12 20V5M5 11l7-7 7 7" />
        </svg>
        <span className="max-w-[85%] rounded-xl bg-green px-3 py-1.5 text-end text-xs leading-snug font-bold text-on-brand">
          {m.tutorial.langHint}
        </span>
      </div>

      <div className="mt-2 flex justify-center gap-2">
        <span className="rounded-full bg-green/20 px-3 py-1 text-[11px] font-bold text-green">{m.home.find.label}</span>
        <span aria-hidden className="text-base">🤝</span>
        <span className="rounded-full bg-orange/20 px-3 py-1 text-[11px] font-bold text-orange">{m.home.jobs.label}</span>
      </div>
    </div>
  );
}

function Browse() {
  const { m } = useI18n();
  return (
    <div className="grid w-full grid-cols-4 gap-2">
      {FIELDS.slice(0, 4).map((f) => (
        <div key={f.value} className="flex flex-col items-center gap-1">
          <span aria-hidden className="flex size-12 items-center justify-center rounded-xl bg-raised text-2xl">
            {FIELD_ICONS[f.value]}
          </span>
          <span className="line-clamp-2 text-center text-[10px] leading-tight text-ink-muted">
            {optionName(m.options.fields, f.value)}
          </span>
        </div>
      ))}
      <div className="col-span-4 mt-2 flex gap-2">
        {["🇻🇳", "🇲🇳", "🇺🇿"].map((flag) => (
          <div key={flag} className="flex flex-1 flex-col gap-1 rounded-xl bg-raised p-2">
            <span className="flex aspect-square items-center justify-center rounded-lg bg-canvas text-2xl">{flag}</span>
            <span className="h-1.5 w-3/4 rounded-full bg-line" />
          </div>
        ))}
      </div>
    </div>
  );
}

function Chat() {
  const { m } = useI18n();
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-raised">
        <div className="h-full w-1/3 rounded-full bg-green" />
      </div>
      <p className="w-fit max-w-[85%] rounded-2xl rounded-ss-md bg-raised px-3 py-2 text-xs font-bold">
        {m.find.questions.fields.title}
      </p>
      <p className="w-fit max-w-[85%] self-end rounded-2xl rounded-se-md bg-green px-3 py-2 text-xs font-bold text-on-brand">
        {optionName(m.options.fields, "culture_experience")}
      </p>
      <p className="w-fit max-w-[85%] rounded-2xl rounded-ss-md bg-raised px-3 py-2 text-xs font-bold">
        {m.find.questions.country.title}
      </p>
    </div>
  );
}

function Jobs() {
  const { m } = useI18n();
  return (
    <div className="flex w-full flex-col gap-2 rounded-xl border border-line bg-canvas p-3">
      <span className="w-fit rounded-full bg-orange/20 px-2 py-0.5 text-[10px] font-bold text-orange">{m.jobs.open}</span>
      <span className="h-2.5 w-4/5 rounded-full bg-line" />
      <span className="h-2 w-3/5 rounded-full bg-raised" />
      <span className="h-2 w-2/5 rounded-full bg-raised" />
      <span className="mt-1 rounded-lg bg-orange py-2 text-center text-xs font-bold text-on-brand">
        {m.jobs.detail.apply}
      </span>
    </div>
  );
}
