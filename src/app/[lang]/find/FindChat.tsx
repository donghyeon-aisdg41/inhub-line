"use client";

// 맞춤형 질문 8개를 채팅처럼 하나씩 묻는다 (숨고 견적 화면 참고).
//   왼쪽 말풍선 = 질문, 오른쪽 말풍선 = 고른 답 + '수정'. 위쪽 막대는 진행률.
//   하나만 고르는 질문은 누르면 바로 다음으로, 여러 개 고르는 질문은 '선택 완료'로 넘어간다.
// 다 답하면 '추천 강사 보기'로 /find/result 에 답변을 주소에 담아 보낸다 (주소 형식은 find-answers.ts).
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, buttonClass } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { useI18n } from "@/i18n/client";
import { INTL_LOCALE, fmt } from "@/i18n/config";
import Link from "@/i18n/Link";
import type { Messages } from "@/i18n/messages/ko";
import { cn } from "@/lib/cn";
import {
  BUDGET_RANGES,
  CLASS_FORMATS,
  COUNTRIES,
  FIELDS,
  HEADCOUNT_RANGES,
  REGIONS,
  TARGETS,
  type Option,
} from "@/lib/constants/options";
import { formatDate } from "@/lib/dates";
import { answersToQuery, type FindAnswers } from "@/lib/find-answers";

type Answer = (next: Partial<FindAnswers>) => void;

type QuestionId = keyof Messages["find"]["questions"];

type Question = {
  id: QuestionId;
  answered: (a: FindAnswers) => boolean;
  /** 오른쪽 말풍선에 보일 답 */
  summary: (a: FindAnswers) => string;
  /** 답을 고르는 칸. answer 를 부르면 그 질문은 끝나고 다음 질문으로 간다. */
  input: (a: FindAnswers, answer: Answer) => ReactNode;
};

/** 선택지 이름표 (지금 언어). value → 이름 */
type Labels = Record<string, string>;
const name = (l: Labels, v: string | null) => (v ? (l[v] ?? v) : "");
const names = (l: Labels, values: string[]) => values.map((v) => name(l, v)).join(", ");

function buildQuestions(m: Messages, intlLocale: string, available: string[]): Question[] {
  const o = m.options;
  const f = m.find;
  return [
  {
    id: "fields",
    answered: (a) => a.fields.length > 0,
    summary: (a) => names(o.fields, a.fields),
    input: (a, answer) => <MultiPick options={FIELDS} labels={o.fields} initial={a.fields} onDone={(fields) => answer({ fields })} />,
  },
  {
    id: "country",
    answered: (a) => a.country !== null,
    summary: (a) => name(o.countries, a.country),
    input: (a, answer) => (
      <CountryPick available={available} value={a.country} onPick={(country) => answer({ country })} />
    ),
  },
  {
    id: "targets",
    answered: (a) => a.targets.length > 0,
    summary: (a) => names(o.targets, a.targets),
    input: (a, answer) => <MultiPick options={TARGETS} labels={o.targets} initial={a.targets} onDone={(targets) => answer({ targets })} />,
  },
  {
    id: "headcount",
    answered: (a) => a.headcount !== null,
    summary: (a) => name(o.headcount, a.headcount),
    input: (a, answer) => (
      <SinglePick options={HEADCOUNT_RANGES} labels={o.headcount} value={a.headcount} onPick={(headcount) => answer({ headcount })} />
    ),
  },
  {
    id: "place",
    answered: (a) => a.region !== null,
    summary: (a) => [name(o.regions, a.region), a.address].filter(Boolean).join(" · "),
    input: (a, answer) => <PlaceInput initial={a} onDone={answer} />,
  },
  {
    id: "date",
    answered: (a) => a.date !== null || a.flexible,
    summary: (a) =>
      [a.date ? formatDate(a.date, intlLocale) : null, a.time || null, a.flexible ? (a.date ? f.summaryFlexible : f.summaryUndecided) : null]
        .filter(Boolean)
        .join(" · "),
    input: (a, answer) => <DateInput initial={a} onDone={answer} />,
  },
  {
    id: "format",
    answered: (a) => a.format !== null,
    summary: (a) => name(o.formats, a.format),
    input: (a, answer) => <SinglePick options={CLASS_FORMATS} labels={o.formats} value={a.format} onPick={(format) => answer({ format })} />,
  },
  {
    id: "budget",
    answered: (a) => a.budget !== null,
    summary: (a) => [name(o.budgets, a.budget), a.material ? f.materialIncluded : null].filter(Boolean).join(" · "),
    input: (a, answer) => <BudgetInput initial={a} onDone={answer} />,
  },
  ];
}

export default function FindChat({ initial, countries }: { initial: FindAnswers; countries: string[] }) {
  const { locale, m } = useI18n();
  const f = m.find;
  const QUESTIONS = buildQuestions(m, INTL_LOCALE[locale], countries);
  const [answers, setAnswers] = useState(initial);
  // 수정 중인 질문 번호. 없으면 아직 답하지 않은 첫 질문을 묻는다.
  const [editing, setEditing] = useState<number | null>(null);
  const firstOpen = QUESTIONS.findIndex((q) => !q.answered(answers));
  const active = editing ?? (firstOpen === -1 ? null : firstOpen);
  const done = QUESTIONS.filter((q) => q.answered(answers)).length;
  const percent = Math.round((done / QUESTIONS.length) * 100);

  // 새 질문(또는 마지막 안내)이 나오면 그쪽으로 화면을 내린다. 처음 들어왔을 때는 그대로 둔다.
  const focusRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    focusRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [active]);

  function answer(index: number, next: Partial<FindAnswers>) {
    setAnswers((prev) => ({ ...prev, ...next }));
    setEditing(null);
  }

  return (
    <div className="flex flex-col">
      {/* 위쪽: 제목 + 진행률 막대 */}
      <div className="sticky top-14 z-10 -mx-4 border-b border-line bg-canvas/95 px-4 pt-3 pb-3 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-base font-bold">{f.title}</h1>
          <span className="text-sm font-bold text-brand" aria-hidden>
            {percent}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={f.progressLabel}
          aria-valuemin={0}
          aria-valuemax={QUESTIONS.length}
          aria-valuenow={done}
          aria-valuetext={fmt(f.progressText, { total: QUESTIONS.length, done })}
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-raised"
        >
          <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <div role="log" aria-live="polite" className="flex flex-col gap-3 py-6">
        <BotBubble>
          {f.greeting}
          <br />
          <b>{f.greetingEm}</b>
        </BotBubble>

        {QUESTIONS.map((q, i) => {
          const isActive = i === active;
          const show = isActive || q.answered(answers);
          if (!show) return null;
          return (
            <div key={q.id} ref={isActive ? focusRef : undefined} className="flex scroll-mt-32 flex-col gap-3">
              <BotBubble wide={isActive}>
                <p className="font-bold">{f.questions[q.id].title}</p>
                {f.questions[q.id].hint && <p className="mt-0.5 text-sm text-ink-muted">{f.questions[q.id].hint}</p>}
                {isActive && (
                  <div className="mt-4">
                    {q.input(answers, (next) => answer(i, next))}
                    {editing === i && (
                      <button
                        type="button"
                        onClick={() => setEditing(null)}
                        className="mt-3 min-h-11 w-full rounded-xl text-sm font-medium text-ink-muted hover:bg-raised"
                      >
                        {f.cancelEdit}
                      </button>
                    )}
                  </div>
                )}
              </BotBubble>
              {!isActive && (
                <UserBubble
                  text={q.summary(answers)}
                  onEdit={() => setEditing(i)}
                  editLabel={fmt(f.editAria, { question: f.questions[q.id].title })}
                  editText={f.edit}
                />
              )}
            </div>
          );
        })}

        {active === null && (
          <div ref={focusRef} className="flex scroll-mt-32 flex-col gap-3">
            <BotBubble wide>
              <p className="font-bold">{f.thanks}</p>
              <p className="mt-0.5 text-sm text-ink-muted">{f.thanksSub}</p>
              <Link
                href={`/find/result?${answersToQuery(answers)}`}
                className={cn(buttonClass({ size: "lg", full: true }), "mt-4")}
              >
                {f.seeResults}
              </Link>
            </BotBubble>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- 말풍선 ---------- */

const appear = "transition duration-300 ease-out starting:translate-y-2 starting:opacity-0";

function BotBubble({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div
      className={cn(
        "w-fit rounded-2xl rounded-ss-md bg-surface px-5 py-4 text-base leading-relaxed",
        wide ? "w-full max-w-xl" : "max-w-[85%]",
        appear,
      )}
    >
      {children}
    </div>
  );
}

function UserBubble({
  text,
  onEdit,
  editLabel,
  editText,
}: {
  text: string;
  onEdit: () => void;
  editLabel: string;
  editText: string;
}) {
  return (
    <div className={cn("flex flex-col items-end gap-1", appear)}>
      <p className="max-w-[85%] rounded-2xl rounded-se-md bg-brand px-5 py-3 text-base font-bold text-on-brand">{text}</p>
      <button
        type="button"
        onClick={onEdit}
        aria-label={editLabel}
        className="min-h-9 px-1 text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
      >
        {editText}
      </button>
    </div>
  );
}

/* ---------- 답 고르는 칸 ---------- */

function OptionButton({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "min-h-12 rounded-xl border px-3 py-2 text-base font-medium transition-colors",
        selected ? "border-brand bg-brand-soft font-bold text-brand" : "border-line bg-canvas hover:border-brand",
      )}
    >
      {children}
    </button>
  );
}

/** 하나만 고르기: 누르면 바로 답이 된다 */
function SinglePick({
  options,
  labels,
  value,
  columns = 2,
  onPick,
}: {
  options: readonly Option[];
  labels: Labels;
  value: string | null;
  columns?: 2 | 3;
  onPick: (value: string) => void;
}) {
  return (
    <div className={cn("grid gap-2", columns === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2")}>
      {options.map((o) => (
        <OptionButton key={o.value} selected={o.value === value} onClick={() => onPick(o.value)}>
          {name(labels, o.value)}
        </OptionButton>
      ))}
    </div>
  );
}

/** 나라 고르기: 강사가 있는 나라를 먼저, 아직 없는 나라는 아래에 안내와 함께 */
function CountryPick({ available, value, onPick }: { available: string[]; value: string | null; onPick: (value: string) => void }) {
  const { m } = useI18n();
  const has = COUNTRIES.filter((c) => available.includes(c.value));
  const rest = COUNTRIES.filter((c) => !available.includes(c.value));
  const props = { labels: m.options.countries, value, columns: 3 as const, onPick };
  if (has.length === 0 || rest.length === 0) return <SinglePick options={COUNTRIES} {...props} />;
  return (
    <div className="flex flex-col gap-3">
      <SinglePick options={has} {...props} />
      <p className="mt-1 text-sm text-ink-muted">{m.common.noInstructorYet}</p>
      <SinglePick options={rest} {...props} />
    </div>
  );
}

/** 여러 개 고르기: 고른 뒤 '선택 완료' */
function MultiPick({
  options,
  labels,
  initial,
  onDone,
}: {
  options: readonly Option[];
  labels: Labels;
  initial: string[];
  onDone: (values: string[]) => void;
}) {
  const { m } = useI18n();
  const [picked, setPicked] = useState(initial);
  const toggle = (v: string) => setPicked((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));
  // 선택지 순서대로 저장
  const ordered = options.map((o) => o.value).filter((v) => picked.includes(v));
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        {options.map((o) => (
          <OptionButton key={o.value} selected={picked.includes(o.value)} onClick={() => toggle(o.value)}>
            {name(labels, o.value)}
          </OptionButton>
        ))}
      </div>
      <Button type="button" size="lg" full disabled={ordered.length === 0} onClick={() => onDone(ordered)}>
        {ordered.length === 0 ? m.find.pickAtLeastOne : fmt(m.find.pickedDone, { n: ordered.length })}
      </Button>
    </div>
  );
}

function PlaceInput({ initial, onDone }: { initial: FindAnswers; onDone: Answer }) {
  const { m } = useI18n();
  const f = m.find;
  const [region, setRegion] = useState(initial.region);
  const [address, setAddress] = useState(initial.address);
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-2">
        {REGIONS.map((o) => (
          <OptionButton key={o.value} selected={o.value === region} onClick={() => setRegion(o.value)}>
            {name(m.options.regions, o.value)}
          </OptionButton>
        ))}
      </div>
      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium">
          {f.address} <span className="text-ink-muted">{f.optional}</span>
        </span>
        <Input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          maxLength={200}
          placeholder={f.addressPlaceholder}
        />
      </label>
      <Button
        type="button"
        size="lg"
        full
        disabled={!region}
        onClick={() => onDone({ region, address: address.trim() })}
      >
        {region ? f.next : f.needRegion}
      </Button>
    </div>
  );
}

function DateInput({ initial, onDone }: { initial: FindAnswers; onDone: Answer }) {
  const { m } = useI18n();
  const f = m.find;
  const [date, setDate] = useState(initial.date ?? "");
  const [time, setTime] = useState(initial.time);
  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">{f.date}</span>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">
            {f.time} <span className="text-ink-muted">{f.optional}</span>
          </span>
          <Input value={time} onChange={(e) => setTime(e.target.value)} maxLength={50} placeholder={f.timePlaceholder} />
        </label>
      </div>
      <Button
        type="button"
        size="lg"
        full
        disabled={!date}
        onClick={() => onDone({ date, time: time.trim(), flexible: false })}
      >
        {date ? f.useDate : f.needDate}
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="lg"
        full
        onClick={() => onDone({ date: date || null, time: time.trim(), flexible: true })}
      >
        {date ? f.dateFlexible : f.undecided}
      </Button>
    </div>
  );
}

function BudgetInput({ initial, onDone }: { initial: FindAnswers; onDone: Answer }) {
  const { m } = useI18n();
  const [material, setMaterial] = useState(initial.material);
  const [budget, setBudget] = useState(initial.budget);
  // 금액 → 재료비 포함 여부 → 다음. (금액을 누르자마자 넘어가면 재료비를 놓치기 쉽다)
  return (
    <div className="flex flex-col gap-3">
      <SinglePick options={BUDGET_RANGES} labels={m.options.budgets} value={budget} onPick={setBudget} />
      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl bg-canvas px-4 py-2 text-sm">
        <input
          type="checkbox"
          checked={material}
          onChange={(e) => setMaterial(e.target.checked)}
          className="size-5 accent-[var(--color-brand)]"
        />
        {m.find.material}
      </label>
      <Button type="button" size="lg" full disabled={!budget} onClick={() => onDone({ budget, material })}>
        {m.find.next}
      </Button>
    </div>
  );
}
