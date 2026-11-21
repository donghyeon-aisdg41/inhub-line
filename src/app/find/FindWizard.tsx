"use client";

// 맞춤형 질문 8단계: 한 화면에 질문 하나, 진행률, 이전·다음, 필수값 검사.
// 모든 질문이 하나의 폼 안에 있고(지금 질문만 보이게 함), 마지막에 /find/result 로 답변을 주소에 담아 보낸다.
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

type Step = {
  title: string;
  hint?: string;
  body: (a: FindAnswers) => ReactNode;
  /** 문제가 있으면 안내 문구, 괜찮으면 null */
  check: (form: FormData) => string | null;
};

const has = (form: FormData, key: string) => form.getAll(key).some((v) => String(v).trim() !== "");

const STEPS: Step[] = [
  {
    title: "어떤 수업이 필요하세요?",
    hint: "해당하는 것을 모두 골라 주세요.",
    body: (a) => <ChoiceGroup name={K.fields} options={FIELDS} multiple defaultValue={a.fields} legend="수업 분야" />,
    check: (f) => (has(f, K.fields) ? null : "수업 분야를 하나 이상 골라 주세요."),
  },
  {
    title: "어느 나라 문화를 소개받고 싶으세요?",
    hint: "그 나라 출신 강사를 추천해 드려요.",
    body: (a) => <ChoiceGroup name={K.country} options={COUNTRIES} columns={3} defaultValue={a.country} legend="국가" />,
    check: (f) => (has(f, K.country) ? null : "나라를 하나 골라 주세요."),
  },
  {
    title: "수업을 듣는 대상은 누구인가요?",
    hint: "기관 유형을 모두 골라 주세요.",
    body: (a) => <ChoiceGroup name={K.targets} options={TARGETS} multiple defaultValue={a.targets} legend="대상" />,
    check: (f) => (has(f, K.targets) ? null : "대상을 하나 이상 골라 주세요."),
  },
  {
    title: "몇 명 정도 참여하나요?",
    body: (a) => (
      <ChoiceGroup name={K.headcount} options={HEADCOUNT_RANGES} defaultValue={a.headcount} legend="인원" />
    ),
    check: (f) => (has(f, K.headcount) ? null : "인원을 골라 주세요."),
  },
  {
    title: "수업 장소는 어디인가요?",
    hint: "시·도를 고르고, 주소를 알면 적어 주세요.",
    body: (a) => (
      <div className="flex flex-col gap-4">
        <ChoiceGroup name={K.region} options={REGIONS} columns={3} defaultValue={a.region} legend="지역" />
        <label className="flex flex-col gap-2">
          <span className="text-base font-bold">
            주소 <span className="font-normal text-ink-muted">(선택)</span>
          </span>
          <Input name={K.address} defaultValue={a.address} maxLength={200} placeholder="예) 서울 마포구 ○○초등학교" />
        </label>
      </div>
    ),
    check: (f) => (has(f, K.region) ? null : "시·도를 골라 주세요."),
  },
  {
    title: "언제 수업하면 좋을까요?",
    hint: "아직 정하지 않았다면 ‘아직 미정’을 체크해 주세요.",
    body: (a) => (
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2">
            <span className="text-base font-bold">날짜</span>
            <Input type="date" name={K.date} defaultValue={a.date ?? ""} />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-base font-bold">
              시간 <span className="font-normal text-ink-muted">(선택)</span>
            </span>
            <Input name={K.time} defaultValue={a.time} maxLength={50} placeholder="예) 오후 2시~3시 30분" />
          </label>
        </div>
        <Checkbox name={K.flexible} value="1" defaultChecked={a.flexible} label="아직 미정이에요 / 일정 협의 가능해요" />
      </div>
    ),
    check: (f) => (has(f, K.date) || has(f, K.flexible) ? null : "날짜를 고르거나 ‘아직 미정’을 체크해 주세요."),
  },
  {
    title: "어떤 형태의 수업을 원하세요?",
    body: (a) => <ChoiceGroup name={K.format} options={CLASS_FORMATS} defaultValue={a.format} legend="수업 형태" />,
    check: (f) => (has(f, K.format) ? null : "수업 형태를 골라 주세요."),
  },
  {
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
];

export default function FindWizard({ initial }: { initial: FindAnswers }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const last = step === STEPS.length - 1;

  const problemAt = (index: number) => STEPS[index].check(new FormData(formRef.current!));

  function goNext() {
    const problem = problemAt(step);
    if (problem) return setError(problem);
    setError(null);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    window.scrollTo({ top: 0 });
  }

  function goBack() {
    setError(null);
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 0 });
  }

  return (
    <Form
      ref={formRef}
      action="/find/result"
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        // 마지막 질문 전에는 Enter 를 눌러도 제출하지 않고 다음 질문으로
        if (!last) {
          event.preventDefault();
          goNext();
          return;
        }
        const firstProblem = STEPS.findIndex((_, i) => problemAt(i) !== null);
        if (firstProblem !== -1) {
          event.preventDefault();
          setStep(firstProblem);
          setError(problemAt(firstProblem));
        }
      }}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm font-bold">
          <span className="text-brand">
            질문 {step + 1} / {STEPS.length}
          </span>
          {step > 0 && (
            <button type="button" onClick={goBack} className="text-ink-muted hover:text-ink">
              ← 이전 질문
            </button>
          )}
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-line"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={step + 1}
          aria-label="진행률"
        >
          <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
      </div>

      {STEPS.map((s, i) => (
        <section key={s.title} hidden={i !== step} className="flex flex-col gap-4" aria-labelledby={`q-${i}`}>
          <div className="flex flex-col gap-1">
            <h2 id={`q-${i}`} className="text-2xl leading-snug font-bold">
              {s.title}
            </h2>
            {s.hint && <p className="text-base text-ink-muted">{s.hint}</p>}
          </div>
          {s.body(initial)}
        </section>
      ))}

      <p className={cn("min-h-6 text-base font-medium text-danger", !error && "invisible")} role="alert">
        {error}
      </p>

      <div className="flex gap-3">
        {step > 0 && (
          <Button type="button" variant="secondary" size="lg" onClick={goBack} className="flex-1">
            이전
          </Button>
        )}
        {last ? (
          <Button type="submit" size="lg" className="flex-[2]">
            추천 강사 보기
          </Button>
        ) : (
          <Button type="button" size="lg" onClick={goNext} className="flex-[2]">
            다음
          </Button>
        )}
      </div>
    </Form>
  );
}
