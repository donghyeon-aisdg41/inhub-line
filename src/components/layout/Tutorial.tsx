"use client";

// 처음 방문했을 때 보이는 사용 방법 안내 (4장, 좌우로 넘기기). 네이버 블로그 앱 첫 화면 튜토리얼 참고.
//   - 메인 화면의 <TutorialAutoOpen /> 이 '아직 안 본 사람'에게 한 번 띄운다 (이 기기의 localStorage 에 기억)
//   - 하단 '사용 방법 보기'(<TutorialOpenButton />)로 언제든 다시 볼 수 있다
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/i18n/client";
import { optionName } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { FIELDS } from "@/lib/constants/options";
import { FIELD_ICONS } from "@/lib/flags";

const SEEN_KEY = "inhub-tutorial-seen";
const OPEN_EVENT = "inhub:tutorial-open";

const openTutorial = () => window.dispatchEvent(new Event(OPEN_EVENT));

/** 메인 화면에 둔다: 처음 온 사람에게만 튜토리얼을 연다 */
export function TutorialAutoOpen() {
  useEffect(() => {
    let seen = false;
    try {
      seen = localStorage.getItem(SEEN_KEY) === "1";
    } catch {
      seen = true; // 저장소를 못 쓰면(사생활 보호 모드 등) 매번 뜨지 않게 띄우지 않는다
    }
    if (seen) return;
    const timer = setTimeout(openTutorial, 400);
    return () => clearTimeout(timer);
  }, []);
  return null;
}

/** 하단 '사용 방법 보기' 버튼 */
export function TutorialOpenButton({ className }: { className?: string }) {
  const { m } = useI18n();
  return (
    <button type="button" onClick={openTutorial} className={className}>
      {m.tutorial.open}
    </button>
  );
}

/** 튜토리얼 창. 방문자 화면 바탕(layout)에 하나만 둔다. */
export default function Tutorial() {
  const { m } = useI18n();
  const t = m.tutorial;
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const skipButton = useRef<HTMLButtonElement>(null);
  const last = index === t.slides.length - 1;

  useEffect(() => {
    const onOpen = () => {
      setIndex(0);
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  // 열려 있는 동안: 뒤 화면 스크롤 막기, Esc 로 닫기, 첫 장으로
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    skipButton.current?.focus();
    scroller.current?.scrollTo({ left: 0 });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function close() {
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {
      // 기억하지 못해도 닫기는 된다
    }
    setOpen(false);
  }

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

  if (!open) return null;

  const illustrations: ReactNode[] = [<Welcome key="w" />, <Browse key="b" />, <Chat key="c" />, <Jobs key="j" />];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.label}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="flex w-full max-w-sm flex-col overflow-hidden rounded-3xl border border-line bg-canvas shadow-2xl">
        <div className="flex items-center justify-between px-5 pt-4">
          <span className="text-sm font-bold text-ink-muted">
            {index + 1} / {t.slides.length}
          </span>
          <button
            ref={skipButton}
            type="button"
            onClick={close}
            className="min-h-11 rounded-lg px-3 text-sm font-medium text-ink-muted hover:text-ink"
          >
            {t.skip}
          </button>
        </div>

        <div
          ref={scroller}
          onScroll={onScroll}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
        >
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
            onClick={() => (last ? close() : goTo(index + 1))}
            className="min-h-14 rounded-2xl bg-green text-lg font-bold text-on-brand"
          >
            {last ? t.start : t.next}
          </button>
        </div>
      </div>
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
