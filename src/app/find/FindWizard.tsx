"use client";

// 맞춤형 질문: 8개 질문을 4단계로 묶어 한 화면에 2개씩 보여준다 (조원 디자인 '중간체크').
//   1. 수업 내용(분야·국가)  2. 수업 대상(대상·인원)  3. 진행 방식(수업 형태·장소)  4. 일정과 예산(일시·강사료)
// 모든 질문이 하나의 폼 안에 있고(지금 단계만 보이게 함), 마지막에 /find/result 로 답변을 주소에 담아 보낸다.
import Form from "next/form";
import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox, ChoiceGroup } from "@/components/ui/Choice";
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
} from "@/lib/constants/options";
import { ANSWER_KEYS as K, type FindAnswers } from "@/lib/find-answers";

type Question = {
  id: string;
  title: string;
  hint?: string;
  body: (a: FindAnswers) => ReactNode;
  /** 문제가 있으면 안내 문구, 괜찮으면 null */
  check: (form: FormData) => string | null;
};

const has = (form: FormData, key: string) => form.getAll(key).some((v) => String(v).trim() !== "");

const Q: Record<string, Question> = {
  fields: {
    id: "fields",
    title: "어떤 수업이 필요하세요?",
    hint: "해당하는 것을 모두 골라 주세요.",
    body: (a) => <ChoiceGroup name={K.fields} options={FIELDS} multiple defaultValue={a.fields} legend="수업 분야" />,
    check: (f) => (has(f, K.fields) ? null : "수업 분야를 하나 이상 골라 주세요."),
  },
  country: {
    id: "country",
    title: "어느 나라 문화를 소개받고 싶으세요?",
    hint: "그 나라 출신 강사를 추천해 드려요.",
    body: (a) => <ChoiceGroup name={K.country} options={COUNTRIES} columns={3} defaultValue={a.country} legend="국가" />,
    check: (f) => (has(f, K.country) ? null : "나라를 하나 골라 주세요."),
  },
  targets: {
    id: "targets",
    title: "수업을 듣는 대상은 누구인가요?",
    hint: "기관 유형을 모두 골라 주세요.",
    body: (a) => <ChoiceGroup name={K.targets} options={TARGETS} multiple defaultValue={a.targets} legend="대상" />,
    check: (f) => (has(f, K.targets) ? null : "대상을 하나 이상 골라 주세요."),
  },
  headcount: {
    id: "headcount",
    title: "몇 명 정도 참여하나요?",
    body: (a) => <ChoiceGroup name={K.headcount} options={HEADCOUNT_RANGES} defaultValue={a.headcount} legend="인원" />,
    check: (f) => (has(f, K.headcount) ? null : "인원을 골라 주세요."),
  },
  format: {
    id: "format",
    title: "어떤 형태의 수업을 원하세요?",
    body: (a) => <ChoiceGroup name={K.format} options={CLASS_FORMATS} defaultValue={a.format} legend="수업 형태" />,
    check: (f) => (has(f, K.format) ? null : "수업 형태를 골라 주세요."),
  },
  place: {
    id: "place",
    title: "수업 장소는 어디인가요?",
    hint: "시·도를 고르고, 주소를 알면 적어 주세요.",
    body: (a) => (
      <div className="flex flex-col gap-4">
        <ChoiceGroup name={K.region} options={REGIONS} columns={3} defaultValue={a.region} legend="지역" />
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">
            주소 <span className="text-ink-muted">(선택)</span>
          </span>
          <Input name={K.address} defaultValue={a.address} maxLength={200} placeholder="예) 서울 마포구 ○○초등학교" />
        </label>
      </div>
    ),
    check: (f) => (has(f, K.region) ? null : "시·도를 골라 주세요."),
  },
  date: {
    id: "date",
    title: "언제 수업하면 좋을까요?",
    hint: "아직 정하지 않았다면 ‘아직 미정’을 체크해 주세요.",
    body: (a) => (
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">날짜</span>
            <Input type="date" name={K.date} defaultValue={a.date ?? ""} />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">
              시간 <span className="text-ink-muted">(선택)</span>
            </span>
            <Input name={K.time} defaultValue={a.time} maxLength={50} placeholder="예) 오후 2시~3시 30분" />
          </label>
        </div>
        <Checkbox name={K.flexible} value="1" defaultChecked={a.flexible} label="아직 미정이에요 / 일정 협의 가능해요" />
      </div>
    ),
    check: (f) => (has(f, K.date) || has(f, K.flexible) ? null : "날짜를 고르거나 ‘아직 미정’을 체크해 주세요."),
  },
  budget: {
    id: "budget",
    title: "강사료 예산은 어느 정도인가요?",
    hint: "강사에게 드리는 금액이에요. 정확하지 않아도 괜찮아요.",
    body: (a) => (
      <div className="flex flex-col gap-4">
        <ChoiceGroup name={K.budget} options={BUDGET_RANGES} defaultValue={a.budget} legend="강사료 예산" />
        <Checkbox name={K.material} value="1" defaultChecked={a.material} label="재료비도 이 금액에 포함돼요" />
      </div>
    ),
    check: (f) => (has(f, K.budget) ? null : "강사료 구간을 골라 주세요."),
  },
};

const GROUPS = [
  { label: "수업 내용", title: "수업 내용을 알려주세요", questions: [Q.fields, Q.country] },
  { label: "수업 대상", title: "수업 대상을 알려주세요", questions: [Q.targets, Q.headcount] },
  { label: "진행 방식", title: "수업 진행 방식을 알려주세요", questions: [Q.format, Q.place] },
  { label: "일정과 예산", title: "일정과 예산을 알려주세요", questions: [Q.date, Q.budget] },
] as const;

type Errors = Record<string, string>;

export default function FindWizard({ initial }: { initial: FindAnswers }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  // 지금까지 끝까지 확인을 통과한 가장 먼 단계 (단계 탭에서 그 단계까지만 되돌아갈 수 있다)
  const [reached, setReached] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const last = step === GROUPS.length - 1;

  const problemsIn = (index: number): Errors => {
    const form = new FormData(formRef.current!);
    const found: Errors = {};
    for (const q of GROUPS[index].questions) {
      const problem = q.check(form);
      if (problem) found[q.id] = problem;
    }
    return found;
  };

  function moveTo(index: number) {
    setErrors({});
    setStep(index);
    window.scrollTo({ top: 0 });
  }

  function goNext() {
    const found = problemsIn(step);
    if (Object.keys(found).length > 0) return setErrors(found);
    setReached((r) => Math.max(r, step + 1));
    moveTo(Math.min(step + 1, GROUPS.length - 1));
  }

  return (
    <Form
      ref={formRef}
      action="/find/result"
      className="flex flex-col"
      // 답을 고치기 시작하면 빨간 안내는 바로 지운다
      onChange={() => setErrors((e) => (Object.keys(e).length ? {} : e))}
      onSubmit={(event) => {
        // 마지막 단계 전에는 Enter 를 눌러도 제출하지 않고 다음 단계로
        if (!last) {
          event.preventDefault();
          goNext();
          return;
        }
        const firstBad = GROUPS.findIndex((_, i) => Object.keys(problemsIn(i)).length > 0);
        if (firstBad !== -1) {
          event.preventDefault();
          setStep(firstBad);
          setErrors(problemsIn(firstBad));
        }
      }}
    >
      {/* 단계 탭: 지난 단계는 눌러서 돌아갈 수 있다 */}
      <ol className="flex gap-2 sm:gap-3" aria-label="강사 추천 진행 단계">
        {GROUPS.map((g, i) => {
          const current = i === step;
          const done = i < step || (i <= reached && !current);
          return (
            <li
              key={g.label}
              aria-current={current ? "step" : undefined}
              className={cn(
                "min-w-0 flex-1 border-b-2 text-[11px] sm:text-[13px]",
                current || done ? "border-brand text-brand" : "border-line text-ink-muted",
                current && "font-bold",
              )}
            >
              <button
                type="button"
                disabled={i > reached}
                onClick={() => moveTo(i)}
                className="flex min-h-12 w-full items-center gap-1.5 pb-2.5 text-left enabled:hover:text-brand disabled:cursor-default disabled:opacity-50 sm:gap-2"
              >
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full border text-[11px] sm:size-6 sm:text-xs",
                    current ? "border-brand bg-brand text-on-brand" : "border-line",
                  )}
                >
                  {i + 1}
                </span>
                <span className="truncate">{g.label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {GROUPS.map((g, i) => (
        <div key={g.label} hidden={i !== step} className="flex flex-col">
          <div className="flex flex-col gap-2 pt-6 pb-2">
            <h1 className="text-2xl leading-snug font-extrabold">{g.title}</h1>
            <p className="text-sm text-ink-muted">
              {i === GROUPS.length - 1
                ? "정해지지 않은 일정은 ‘아직 미정’으로, 금액은 ‘협의 가능’으로 고를 수 있어요."
                : "원하는 조건을 고르면 알맞은 강사를 추천해 드려요."}
            </p>
          </div>
          {g.questions.map((q) => (
            <section key={q.id} className="flex flex-col gap-3 border-t border-line py-6" aria-labelledby={`q-${q.id}`}>
              <div className="flex flex-col gap-1">
                <h2 id={`q-${q.id}`} className="text-lg font-bold">
                  {q.title}
                </h2>
                {q.hint && <p className="text-sm text-ink-muted">{q.hint}</p>}
              </div>
              {q.body(initial)}
              {errors[q.id] && i === step && (
                <p className="text-sm font-medium text-danger" role="alert">
                  {errors[q.id]}
                </p>
              )}
            </section>
          ))}
        </div>
      ))}

      {/* 아래에 붙어 있는 버튼 줄 */}
      <div className="sticky bottom-0 -mx-4 mt-2 flex gap-3 border-t border-line bg-surface px-4 py-3">
        {step > 0 && (
          <Button type="button" variant="secondary" size="lg" onClick={() => moveTo(step - 1)} className="flex-1">
            이전
          </Button>
        )}
        {last ? (
          <Button type="submit" size="lg" className="flex-[2]">
            추천 강사 보기
          </Button>
        ) : (
          <Button type="button" size="lg" onClick={goNext} className="flex-[2]">
            다음: {GROUPS[step + 1].label}
          </Button>
        )}
      </div>
    </Form>
  );
}
