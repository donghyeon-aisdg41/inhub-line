"use client";

// 처음 방문 안내 (3단계)
//   1) 국적 고르기 → 그 나라 언어로 사이트가 바뀐다 (🇻🇳 → 베트남어, 🇲🇽 → 스페인어 …)
//   2) 사용 방법 4장 (좌우로 넘기기, 고른 언어로)
//   3) 한눈에 보기: 메인 화면을 한 장에 그리고, 화면 안에서 버튼마다 설명을 단다 (마지막 화면, 한화손해보험 앱 안내 참고)
// - 메인 화면의 <TutorialAutoOpen /> 이 '아직 안 본 사람'에게 띄운다 (이 기기의 localStorage 에 기억)
// - 하단 '사용 방법 보기'(<TutorialOpenButton />)로 2)·3)을 다시 볼 수 있다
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
  const choices = [
    { code: "KR", name: t.korea },
    ...COUNTRIES.map((c) => ({ code: c.value, name: optionName(m.options.countries, c.value) })),
  ];

  function choose(next: Locale) {
    setFlag(LANG_KEY);
    if (next === locale) return onSameLanguage();
    // 그 언어의 메인 화면으로 (proxy 가 고른 언어를 기억). 새 화면에서 사용 방법이 그 언어로 이어진다.
    onLeave();
    // 페이지를 새로 불러와야 앞 언어로 미리 받아 둔 화면이 섞이지 않는다
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- 언어를 바꿀 때는 일부러 새로 불러온다
    window.location.assign(`/${next}`);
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

/* ---------- 3) 한눈에 보기: 메인 화면을 한 장에 그리고, 화면 안에 설명을 단다 (튜토리얼 마지막 화면) ---------- */
// 한화손해보험 앱 안내 화면 참고: 화면은 어둡게, 가리키는 버튼만 밝게 + 점선 테두리,
// 바로 옆 빈 곳에 '작은 설명 + 굵은 제목'을 쓰고 짧은 선(끝에 점)으로 버튼과 잇는다.
// 그림 전체를 360×780 좌표로 그린 뒤 화면 크기에 맞춰 통째로 늘리고 줄인다.

const OV_W = 360;
const OV_H = 780;

type Rect = { x: number; y: number; w: number; h: number; round?: number };
type Note = {
  /** 밝게 보여줄 곳 */
  target: Rect;
  /** 설명 위치 (그림 좌표) */
  label: { x: number; y: number; w: number; align?: "start" | "end" };
  /** 선: 설명 쪽 점 → 버튼 쪽 끝 */
  line: [number, number, number, number];
  title: string;
  desc: string;
  /** 넓은 화면 화살표가 들어가는 방향. bottom: 설명에서 옆으로 간 뒤 버튼 아래에서 위로 (다른 버튼을 가로지르지 않게) */
  enter?: { from: "bottom"; x: number };
};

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

  // 그림 옆에 빈 공간이 충분하면(설명 너비 + 화살표 자리) 그 공간에 설명을 쓰고 화살표로 잇는다.
  // 휴대폰처럼 옆 공간이 없으면 그림 안에 설명.
  const byHeight = Math.min((view.h - 132) / OV_H, 1.1);
  const GAP_SIDE = 36;
  const leftover = view.w - 24 - OV_W * byHeight;
  const wide = view.w > 0 && leftover >= 200 + GAP_SIDE;
  const SIDE = wide ? Math.min(300, leftover - GAP_SIDE) : 0;
  const GAPX = wide ? GAP_SIDE : 0;
  const scale = view.w
    ? Math.min((view.h - 132) / OV_H, (view.w - 24 - SIDE - GAPX) / OV_W, wide ? 1.1 : 1.25)
    : 0;

  const notes: Note[] = [
    {
      target: { x: 316, y: 7, w: 36, h: 30, round: 15 },
      label: { x: 324, y: 92, w: 170, align: "end" },
      line: [334, 112, 334, 42],
      enter: { from: "bottom", x: 18 },
      title: m.nav.language,
      desc: c.language,
    },
    {
      target: { x: 174, y: 9, w: 70, h: 26, round: 8 },
      label: { x: 16, y: 54, w: 180 },
      line: [150, 70, 205, 40],
      title: m.nav.findInstructor,
      desc: c.browse,
    },
    {
      target: { x: 12, y: 196, w: 164, h: 84, round: 16 },
      label: { x: 16, y: 148, w: 156 },
      line: [30, 186, 30, 196],
      title: `${m.home.find.title} ${m.home.find.titleEm}`,
      desc: c.find,
    },
    {
      target: { x: 184, y: 196, w: 164, h: 84, round: 16 },
      label: { x: 188, y: 148, w: 156 },
      line: [202, 186, 202, 196],
      enter: { from: "bottom", x: 40 },
      title: `${m.home.jobs.title} ${m.home.jobs.titleEm}`,
      desc: c.jobs,
    },
    {
      target: { x: 12, y: 330, w: 336, h: 38, round: 10 },
      label: { x: 16, y: 288, w: 320 },
      line: [30, 322, 30, 330],
      title: c.fields,
      desc: m.home.browse.fieldsTitle,
    },
    {
      target: { x: 12, y: 412, w: 336, h: 110, round: 12 },
      label: { x: 16, y: 372, w: 320 },
      line: [30, 404, 30, 412],
      title: c.countries,
      desc: m.home.browse.recommendedSub,
    },
    {
      target: { x: 12, y: 568, w: 336, h: 74, round: 12 },
      label: { x: 16, y: 528, w: 320 },
      line: [30, 560, 30, 568],
      title: c.activities,
      desc: m.home.browse.activitiesTitle,
    },
    {
      target: { x: 12, y: 700, w: 230, h: 66, round: 12 },
      label: { x: 16, y: 650, w: 320 },
      line: [30, 692, 30, 700],
      title: c.footer,
      desc: m.footer.operatedBy,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={c.overviewTitle}
      className="fixed inset-0 z-50 flex flex-col items-center bg-black/90 px-3 pt-3 pb-4 backdrop-blur-sm"
    >
      <h2 className="w-full max-w-md text-lg font-extrabold text-green">{c.overviewTitle}</h2>

      {scale > 0 && (
        <div dir="ltr" className="relative mt-2 flex-1" style={{ width: SIDE + GAPX + OV_W * scale, height: OV_H * scale }}>
          {wide && <SideNotes notes={notes} scale={scale} side={SIDE} gap={GAPX} />}
          <div
            className="absolute top-0 overflow-hidden rounded-2xl border border-line"
            style={{ left: SIDE + GAPX, width: OV_W, height: OV_H, transform: `scale(${scale})`, transformOrigin: "top left" }}
          >
            <MockHome />

            {/* 화면은 어둡게, 가리키는 곳만 뚫어서 밝게 + 점선 테두리 + 잇는 선 */}
            <svg className="absolute inset-0" width={OV_W} height={OV_H} aria-hidden>
              <defs>
                <PencilFilter id="pencil-in" />
                <mask id="ov-holes">
                  <rect width={OV_W} height={OV_H} fill="white" />
                  {notes.map((n, i) => (
                    <rect key={i} x={n.target.x} y={n.target.y} width={n.target.w} height={n.target.h} rx={n.target.round ?? 10} fill="black" />
                  ))}
                </mask>
              </defs>
              <rect width={OV_W} height={OV_H} fill="rgba(0,0,0,0.74)" mask="url(#ov-holes)" />
              {notes.map((n, i) => (
                <g key={i}>
                  <rect
                    x={n.target.x - 2}
                    y={n.target.y - 2}
                    width={n.target.w + 4}
                    height={n.target.h + 4}
                    rx={(n.target.round ?? 10) + 2}
                    fill="none"
                    stroke="#e04b83"
                    strokeWidth="1.6"
                    strokeDasharray="5 4"
                  />
                  {!wide && (
                    <>
                      <g filter="url(#pencil-in)">
                        <path
                          d={`M ${n.line[0]} ${n.line[1]} L ${n.line[2]} ${n.line[3]}`}
                          stroke="#ffffff"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeDasharray="4 3.5"
                        />
                        <circle cx={n.line[0]} cy={n.line[1]} r="3" fill="#ffffff" />
                      </g>
                    </>
                  )}
                </g>
              ))}
            </svg>

            {/* 설명: 작은 설명 + 굵은 제목 (휴대폰: 그림 안) */}
            {!wide && notes.map((n, i) => (
              <div
                key={i}
                className={cn("absolute flex flex-col", n.label.align === "end" ? "items-end text-end" : "items-start text-start")}
                style={{
                  top: n.label.y,
                  width: n.label.w,
                  ...(n.label.align === "end" ? { left: n.label.x - n.label.w } : { left: n.label.x }),
                }}
              >
                <span className="line-clamp-1 text-[11px] leading-tight text-white/75">{n.desc}</span>
                <span className="line-clamp-1 text-[15px] leading-snug font-extrabold text-white">{n.title}</span>
              </div>
            ))}
          </div>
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

/** 연필로 그린 듯 선을 살짝 떨리게 하는 효과 (SVG 필터) */
function PencilFilter({ id }: { id: string }) {
  return (
    <filter id={id} filterUnits="userSpaceOnUse" x="-50" y="-50" width="4000" height="4000">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  );
}

/** 넓은 화면: 그림 왼쪽 빈 공간에 설명을 세로로 늘어놓고, 흰 화살표로 버튼과 잇는다 (형광 초록 버튼 앞에서도 잘 보이게 흰색) */
function SideNotes({ notes, scale, side, gap }: { notes: Note[]; scale: number; side: number; gap: number }) {
  const ROW = 50;
  const left = side + gap; // 그림 왼쪽 끝 (화면 좌표)
  const sorted = notes
    .map((n) => {
      if (n.enter?.from === "bottom") {
        // 버튼 아래 가운데로 들어간다: 설명은 버튼보다 아래에
        const ax = left + (n.target.x + n.enter.x) * scale;
        const ay = (n.target.y + n.target.h) * scale + 6;
        return { ...n, ax, ay, want: ay + 22 };
      }
      // 버튼 왼쪽 가운데로 들어간다
      const ax = left + n.target.x * scale - 6;
      const ay = (n.target.y + n.target.h / 2) * scale;
      return { ...n, ax, ay, want: ay };
    })
    .sort((a, b) => a.want - b.want);
  // 설명끼리 겹치지 않게 아래로 밀기
  const placed: (typeof sorted[number] & { ly: number })[] = [];
  for (const n of sorted) {
    const before = placed.at(-1);
    placed.push({ ...n, ly: Math.max(n.want, before ? before.ly + ROW : 22, 22) });
  }
  const height = Math.max(OV_H * scale, (placed.at(-1)?.ly ?? 0) + 30);
  const r = 14; // 꺾이는 곳 둥글게
  const sx = side + 6; // 설명 쪽 출발점
  const pathOf = (n: (typeof placed)[number]) => {
    if (n.enter?.from === "bottom") {
      // 옆으로 가다가 둥글게 꺾어서 위로 → 버튼 아래
      return `M ${sx} ${n.ly} H ${n.ax - r} Q ${n.ax} ${n.ly} ${n.ax} ${n.ly - r} V ${n.ay}`;
    }
    const top = n.target.y * scale + 4;
    const bottom = (n.target.y + n.target.h) * scale - 4;
    // 설명 높이가 버튼 높이 안에 들어가면 경사 없이 똑바로
    if (n.ly >= top && n.ly <= bottom) return `M ${sx} ${n.ly} H ${n.ax}`;
    // 아니면 대각선 대신 꺾인 직선: 옆으로 → 위(아래)로 → 버튼 쪽으로 (모서리만 둥글게)
    const endY = Math.min(Math.max(n.ly, top), bottom);
    const turnX = n.ax - 22;
    const k = Math.min(10, Math.abs(endY - n.ly) / 2);
    const dir = endY < n.ly ? -1 : 1;
    return [
      `M ${sx} ${n.ly}`,
      `H ${turnX - k}`,
      `Q ${turnX} ${n.ly} ${turnX} ${n.ly + dir * k}`,
      `V ${endY - dir * k}`,
      `Q ${turnX} ${endY} ${turnX + k} ${endY}`,
      `H ${n.ax}`,
    ].join(" ");
  };

  return (
    <>
      <svg className="pointer-events-none absolute top-0 left-0 z-10 overflow-visible" width={left + OV_W * scale} height={height} aria-hidden>
        <defs>
          {/* 손으로 그린 듯한 열린 꺾쇠(>) 화살촉 */}
          <marker id="side-arrow" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
            <path d="M2 1.5 L9.5 6 L2 10.5" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </marker>
          <PencilFilter id="pencil-side" />
        </defs>
        {placed.map((n, i) => (
          <g key={i} filter="url(#pencil-side)">
            {/* 잘 보이게 검은 테두리를 먼저 깔고 흰 점선 (연필로 그린 느낌) */}
            <path d={pathOf(n)} fill="none" stroke="rgba(0,0,0,0.6)" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="7 6" />
            <path
              d={pathOf(n)}
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="7 6"
              markerEnd="url(#side-arrow)"
            />
            <circle cx={sx} cy={n.ly} r="3.5" fill="#ffffff" />
          </g>
        ))}
      </svg>
      {placed.map((n, i) => (
        <div key={i} className="absolute flex flex-col items-end text-end" style={{ left: 0, width: side - 8, top: n.ly - 20 }}>
          <span className="line-clamp-1 text-xs leading-tight text-white/70">{n.desc}</span>
          <span className="line-clamp-2 text-base leading-snug font-extrabold text-white">{n.title}</span>
        </div>
      ))}
    </>
  );
}

/** 메인 화면을 360×780 한 장에 단순하게 그린 것 (위치는 Overview 의 notes 와 맞춰 둔 좌표) */
function MockHome() {
  const { m } = useI18n();
  const bar = (x: number, y: number, w: number, h = 8) => (
    <span className="absolute rounded-full bg-line" style={{ left: x, top: y, width: w, height: h }} />
  );
  return (
    <div className="absolute inset-0 bg-canvas text-ink">
      {/* 맨 위 메뉴 */}
      <div className="absolute inset-x-0 top-0 flex h-11 items-center justify-between border-b border-line bg-header px-3">
        <span className="text-base font-extrabold">
          <span className="text-[#222222]">In</span>
          <span className="text-hub">Hub</span>
        </span>
      </div>
      <span className="absolute flex items-center justify-center rounded-md bg-green/15 text-[11px] font-bold text-green" style={{ left: 174, top: 9, width: 70, height: 26 }}>
        {m.nav.findInstructor}
      </span>
      <span className="absolute text-[11px] text-ink-muted" style={{ left: 252, top: 15 }}>
        {m.nav.findJobs}
      </span>
      <span className="absolute flex items-center justify-center text-ink" style={{ left: 316, top: 7, width: 36, height: 30 }}>
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
        </svg>
      </span>

      {/* 큰 제목 */}
      {/* 큰 제목 자리 (글씨 대신 막대로: 위쪽 설명이 잘 보이게) */}
      {bar(90, 62, 180, 12)}
      <span className="absolute rounded-full bg-green/40" style={{ left: 70, top: 82, width: 220, height: 12 }} />
      {bar(60, 116, 240, 6)}
      {bar(80, 128, 200, 6)}

      {/* 기관용·강사용 카드 */}
      {(["find", "jobs"] as const).map((k, i) => {
        const t = m.home[k];
        return (
          <div
            key={k}
            className={cn("absolute flex flex-col gap-1 rounded-2xl px-3 py-2.5 text-on-brand", k === "find" ? "bg-green" : "bg-orange")}
            style={{ left: 12 + i * 172, top: 196, width: 164, height: 84 }}
          >
            <span className="text-[9px] font-bold">{t.label}</span>
            <span className="line-clamp-1 text-[15px] leading-tight font-extrabold">
              {t.title} {t.titleEm}
            </span>
            <span className="mt-auto w-fit rounded-full bg-on-brand px-2.5 py-1 text-[9px] font-bold text-ink">{t.cta} →</span>
          </div>
        );
      })}

      {/* 분야 아이콘 */}
      {bar(16, 306, 150)}
      <div className="absolute flex gap-1.5" style={{ left: 12, top: 330, width: 336 }}>
        {[...FIELDS.map((f) => FIELD_ICONS[f.value]), "›"].map((icon, i) => (
          <span key={i} className="flex h-[38px] flex-1 items-center justify-center rounded-lg bg-surface text-base">
            {icon}
          </span>
        ))}
      </div>

      {/* 나라별 + 추천 강사 */}
      {bar(16, 390, 120)}
      <div className="absolute flex gap-1.5" style={{ left: 12, top: 412 }}>
        {["🇻🇳", "🇲🇳", "🇺🇿", "🇹🇭", "🇯🇵"].map((f) => (
          <span key={f} className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs">
            {f}
          </span>
        ))}
      </div>
      <div className="absolute flex gap-2" style={{ left: 12, top: 440, width: 336 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-1 flex-col gap-1 rounded-xl bg-surface p-1.5">
            <span className="h-[62px] rounded-lg bg-raised" />
            <span className="h-1.5 w-3/4 rounded-full bg-line" />
          </div>
        ))}
      </div>

      {/* 수업 현장 */}
      {bar(16, 546, 130)}
      <div className="absolute flex gap-2" style={{ left: 12, top: 568, width: 336 }}>
        {[0, 1].map((i) => (
          <span key={i} className="flex h-[74px] flex-1 items-center justify-center rounded-xl bg-raised text-2xl">
            📷
          </span>
        ))}
      </div>

      {/* 소개·연락처 */}
      <div className="absolute inset-x-3 rounded-xl border border-line bg-surface" style={{ top: 654, height: 30 }} />
      <div className="absolute inset-x-0 border-t border-line" style={{ top: 692 }} />
      <span className="absolute rounded-lg bg-[#FEE500] px-3 py-1.5 text-[11px] font-bold text-[#191919]" style={{ left: 16, top: 708 }}>
        KakaoTalk
      </span>
      <span className="absolute text-[11px] text-ink-muted underline" style={{ left: 16, top: 742 }}>
        {m.tutorial.open}
      </span>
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
      <div className="flex items-center justify-between rounded-xl border border-line bg-header px-3 py-2">
        <span className="text-lg font-extrabold tracking-tight">
          <span className="text-[#222222]">In</span>
          <span className="text-hub">Hub</span>
        </span>
        <span className="flex items-center gap-2 text-[10px] text-ink-muted">
          <span>{m.nav.findInstructor}</span>
          <span>{m.nav.findJobs}</span>
          <span className="relative flex size-8 items-center justify-center rounded-full bg-green/15 text-ink">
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
