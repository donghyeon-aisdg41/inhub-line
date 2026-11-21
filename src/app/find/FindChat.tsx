"use client";

// 맞춤형 질문 8개를 채팅처럼 하나씩 묻는다 (숨고 견적 화면 참고).
//   왼쪽 말풍선 = 질문, 오른쪽 말풍선 = 고른 답 + '수정'. 위쪽 막대는 진행률.
//   하나만 고르는 질문은 누르면 바로 다음으로, 여러 개 고르는 질문은 '선택 완료'로 넘어간다.
// 다 답하면 '추천 강사 보기'로 /find/result 에 답변을 주소에 담아 보낸다 (주소 형식은 find-answers.ts).
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, buttonClass } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import {
  BUDGET_RANGES,
  CLASS_FORMATS,
  COUNTRIES,
  FIELDS,
  HEADCOUNT_RANGES,
  REGIONS,
  TARGETS,
  labelOf,
  type Option,
} from "@/lib/constants/options";
import { formatDate } from "@/lib/dates";
import { answersToQuery, type FindAnswers } from "@/lib/find-answers";

type Answer = (next: Partial<FindAnswers>) => void;

type Question = {
  id: string;
  title: string;
  hint?: string;
  answered: (a: FindAnswers) => boolean;
  /** 오른쪽 말풍선에 보일 답 */
  summary: (a: FindAnswers) => string;
  /** 답을 고르는 칸. answer 를 부르면 그 질문은 끝나고 다음 질문으로 간다. */
  input: (a: FindAnswers, answer: Answer) => ReactNode;
};

const labels = (options: readonly Option[], values: string[]) => values.map((v) => labelOf(options, v)).join(", ");

const QUESTIONS: Question[] = [
  {
    id: "fields",
    title: "어떤 수업이 필요하세요?",
    hint: "해당하는 것을 모두 골라 주세요.",
    answered: (a) => a.fields.length > 0,
    summary: (a) => labels(FIELDS, a.fields),
    input: (a, answer) => <MultiPick options={FIELDS} initial={a.fields} onDone={(fields) => answer({ fields })} />,
  },
  {
    id: "country",
    title: "어느 나라 문화를 소개받고 싶으세요?",
    hint: "그 나라 출신 강사를 추천해 드려요.",
    answered: (a) => a.country !== null,
    summary: (a) => labelOf(COUNTRIES, a.country ?? ""),
    input: (a, answer) => (
      <SinglePick options={COUNTRIES} value={a.country} columns={3} onPick={(country) => answer({ country })} />
    ),
  },
  {
    id: "targets",
    title: "수업을 듣는 대상은 누구인가요?",
    hint: "기관 유형을 모두 골라 주세요.",
    answered: (a) => a.targets.length > 0,
    summary: (a) => labels(TARGETS, a.targets),
    input: (a, answer) => <MultiPick options={TARGETS} initial={a.targets} onDone={(targets) => answer({ targets })} />,
  },
  {
    id: "headcount",
    title: "몇 명 정도 참여하나요?",
    answered: (a) => a.headcount !== null,
    summary: (a) => labelOf(HEADCOUNT_RANGES, a.headcount ?? ""),
    input: (a, answer) => (
      <SinglePick options={HEADCOUNT_RANGES} value={a.headcount} onPick={(headcount) => answer({ headcount })} />
    ),
  },
  {
    id: "place",
    title: "수업 장소는 어디인가요?",
    hint: "시·도를 고르고, 주소를 알면 적어 주세요.",
    answered: (a) => a.region !== null,
    summary: (a) => [labelOf(REGIONS, a.region ?? ""), a.address].filter(Boolean).join(" · "),
    input: (a, answer) => <PlaceInput initial={a} onDone={answer} />,
  },
  {
    id: "date",
    title: "언제 수업하면 좋을까요?",
    hint: "아직 정하지 않았다면 ‘아직 미정’을 눌러 주세요.",
    answered: (a) => a.date !== null || a.flexible,
    summary: (a) =>
      [a.date ? formatDate(a.date) : null, a.time || null, a.flexible ? (a.date ? "협의 가능" : "아직 미정 / 협의 가능") : null]
        .filter(Boolean)
        .join(" · "),
    input: (a, answer) => <DateInput initial={a} onDone={answer} />,
  },
  {
    id: "format",
    title: "어떤 형태의 수업을 원하세요?",
    answered: (a) => a.format !== null,
    summary: (a) => labelOf(CLASS_FORMATS, a.format ?? ""),
    input: (a, answer) => <SinglePick options={CLASS_FORMATS} value={a.format} onPick={(format) => answer({ format })} />,
  },
  {
    id: "budget",
    title: "강사료 예산은 어느 정도인가요?",
    hint: "강사에게 드리는 금액이에요. 정확하지 않아도 괜찮아요.",
    answered: (a) => a.budget !== null,
    summary: (a) => [labelOf(BUDGET_RANGES, a.budget ?? ""), a.material ? "재료비 포함" : null].filter(Boolean).join(" · "),
    input: (a, answer) => <BudgetInput initial={a} onDone={answer} />,
  },
];

export default function FindChat({ initial }: { initial: FindAnswers }) {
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
          <h1 className="text-base font-bold">맞춤 강사 찾기</h1>
          <span className="text-sm font-bold text-brand" aria-hidden>
            {percent}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="질문 진행률"
          aria-valuemin={0}
          aria-valuemax={QUESTIONS.length}
          aria-valuenow={done}
          aria-valuetext={`${QUESTIONS.length}개 중 ${done}개 답함`}
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-raised"
        >
          <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <div role="log" aria-live="polite" className="flex flex-col gap-3 py-6">
        <BotBubble>
          안녕하세요! 몇 가지만 알려 주시면
          <br />
          <b>딱 맞는 이주민 강사</b>를 추천해 드려요.
        </BotBubble>

        {QUESTIONS.map((q, i) => {
          const isActive = i === active;
          const show = isActive || q.answered(answers);
          if (!show) return null;
          return (
            <div key={q.id} ref={isActive ? focusRef : undefined} className="flex scroll-mt-32 flex-col gap-3">
              <BotBubble wide={isActive}>
                <p className="font-bold">{q.title}</p>
                {q.hint && <p className="mt-0.5 text-sm text-ink-muted">{q.hint}</p>}
                {isActive && (
                  <div className="mt-4">
                    {q.input(answers, (next) => answer(i, next))}
                    {editing === i && (
                      <button
                        type="button"
                        onClick={() => setEditing(null)}
                        className="mt-3 min-h-11 w-full rounded-xl text-sm font-medium text-ink-muted hover:bg-raised"
                      >
                        수정하지 않고 돌아가기
                      </button>
                    )}
                  </div>
                )}
              </BotBubble>
              {!isActive && (
                <UserBubble
                  text={q.summary(answers)}
                  onEdit={() => setEditing(i)}
                  editLabel={`‘${q.title}’ 답 수정`}
                />
              )}
            </div>
          );
        })}

        {active === null && (
          <div ref={focusRef} className="flex scroll-mt-32 flex-col gap-3">
            <BotBubble wide>
              <p className="font-bold">답변 고마워요!</p>
              <p className="mt-0.5 text-sm text-ink-muted">조건에 맞는 강사를 찾아 드릴게요.</p>
              <Link
                href={`/find/result?${answersToQuery(answers)}`}
                className={cn(buttonClass({ size: "lg", full: true }), "mt-4")}
              >
                추천 강사 보기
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
        "w-fit rounded-2xl rounded-tl-md bg-surface px-5 py-4 text-base leading-relaxed",
        wide ? "w-full max-w-xl" : "max-w-[85%]",
        appear,
      )}
    >
      {children}
    </div>
  );
}

function UserBubble({ text, onEdit, editLabel }: { text: string; onEdit: () => void; editLabel: string }) {
  return (
    <div className={cn("flex flex-col items-end gap-1", appear)}>
      <p className="max-w-[85%] rounded-2xl rounded-tr-md bg-brand px-5 py-3 text-base font-bold text-on-brand">{text}</p>
      <button
        type="button"
        onClick={onEdit}
        aria-label={editLabel}
        className="min-h-9 px-1 text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
      >
        수정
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
  value,
  columns = 2,
  onPick,
}: {
  options: readonly Option[];
  value: string | null;
  columns?: 2 | 3;
  onPick: (value: string) => void;
}) {
  return (
    <div className={cn("grid gap-2", columns === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2")}>
      {options.map((o) => (
        <OptionButton key={o.value} selected={o.value === value} onClick={() => onPick(o.value)}>
          {o.label}
        </OptionButton>
      ))}
    </div>
  );
}

/** 여러 개 고르기: 고른 뒤 '선택 완료' */
function MultiPick({
  options,
  initial,
  onDone,
}: {
  options: readonly Option[];
  initial: string[];
  onDone: (values: string[]) => void;
}) {
  const [picked, setPicked] = useState(initial);
  const toggle = (v: string) => setPicked((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));
  // 선택지 순서대로 저장
  const ordered = options.map((o) => o.value).filter((v) => picked.includes(v));
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        {options.map((o) => (
          <OptionButton key={o.value} selected={picked.includes(o.value)} onClick={() => toggle(o.value)}>
            {o.label}
          </OptionButton>
        ))}
      </div>
      <Button type="button" size="lg" full disabled={ordered.length === 0} onClick={() => onDone(ordered)}>
        {ordered.length === 0 ? "하나 이상 골라 주세요" : `${ordered.length}개 선택 완료`}
      </Button>
    </div>
  );
}

function PlaceInput({ initial, onDone }: { initial: FindAnswers; onDone: Answer }) {
  const [region, setRegion] = useState(initial.region);
  const [address, setAddress] = useState(initial.address);
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-2">
        {REGIONS.map((o) => (
          <OptionButton key={o.value} selected={o.value === region} onClick={() => setRegion(o.value)}>
            {o.label}
          </OptionButton>
        ))}
      </div>
      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium">
          주소 <span className="text-ink-muted">(선택)</span>
        </span>
        <Input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          maxLength={200}
          placeholder="예) 서울 마포구 ○○초등학교"
        />
      </label>
      <Button
        type="button"
        size="lg"
        full
        disabled={!region}
        onClick={() => onDone({ region, address: address.trim() })}
      >
        {region ? "다음" : "시·도를 골라 주세요"}
      </Button>
    </div>
  );
}

function DateInput({ initial, onDone }: { initial: FindAnswers; onDone: Answer }) {
  const [date, setDate] = useState(initial.date ?? "");
  const [time, setTime] = useState(initial.time);
  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">날짜</span>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">
            시간 <span className="text-ink-muted">(선택)</span>
          </span>
          <Input value={time} onChange={(e) => setTime(e.target.value)} maxLength={50} placeholder="예) 오후 2시~3시 30분" />
        </label>
      </div>
      <Button
        type="button"
        size="lg"
        full
        disabled={!date}
        onClick={() => onDone({ date, time: time.trim(), flexible: false })}
      >
        {date ? "이 날짜로 할게요" : "날짜를 골라 주세요"}
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="lg"
        full
        onClick={() => onDone({ date: date || null, time: time.trim(), flexible: true })}
      >
        {date ? "이 날짜쯤, 협의 가능해요" : "아직 미정이에요 (협의 가능)"}
      </Button>
    </div>
  );
}

function BudgetInput({ initial, onDone }: { initial: FindAnswers; onDone: Answer }) {
  const [material, setMaterial] = useState(initial.material);
  return (
    <div className="flex flex-col gap-3">
      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl bg-canvas px-4 py-2 text-sm">
        <input
          type="checkbox"
          checked={material}
          onChange={(e) => setMaterial(e.target.checked)}
          className="size-5 accent-[var(--color-brand)]"
        />
        재료비도 이 금액에 포함돼요
      </label>
      <SinglePick options={BUDGET_RANGES} value={initial.budget} onPick={(budget) => onDone({ budget, material })} />
    </div>
  );
}
