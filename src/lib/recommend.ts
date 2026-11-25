// 추천 로직: 기관의 답변과 강사 프로필을 비교해서 순서를 정한다 (DB를 읽지 않는 순수 함수)
//
// - 국가 = 강사 국적. RECOMMEND_SETTINGS.requireCountryMatch 가 true 면 같은 국적만 추천한다.
// - 분야, 대상, 수업 형태(= 강사 수업 방식), 지역: 겹치는 항목이 많을수록 위로.
// - 조건에 맞는 강사가 0명이면 조건을 완화해서(국적·분야 조건 없이 점수순) 보여주고, relaxed 로 알린다.
import { RECOMMEND_SETTINGS } from "./constants/options";

export type Answers = {
  fields: string[];
  country: string | null;
  targets: string[];
  region: string | null;
  classFormat: string | null;
};

export type Candidate = {
  id: string;
  nationality: string;
  fields: string[];
  targets: string[];
  regions: string[];
  nationwide?: boolean;
  class_formats: string[];
};

export type Match<T extends Candidate> = {
  instructor: T;
  score: number;
  /** 겹친 항목 (카드에 '맞는 조건'으로 보여준다) */
  matched: {
    country: boolean;
    fields: string[];
    targets: string[];
    classFormat: boolean;
    region: boolean;
    /** 그 지역이 수업 가능 지역은 아니지만 일정에 따라 갈 수 있음 */
    nationwide: boolean;
  };
};

export type Recommendation<T extends Candidate> = {
  matches: Match<T>[];
  /** true 면 조건에 맞는 강사가 없어서 조건을 완화한 결과 */
  relaxed: boolean;
};

type Settings = {
  requireCountryMatch: boolean;
  weights: { country: number; field: number; target: number; classFormat: number; region: number };
  fallbackLimit: number;
};

function evaluate<T extends Candidate>(answers: Answers, instructor: T, settings: Settings): Match<T> {
  const w = settings.weights;
  const matched = {
    country: answers.country !== null && instructor.nationality === answers.country,
    fields: answers.fields.filter((f) => instructor.fields.includes(f)),
    targets: answers.targets.filter((t) => instructor.targets.includes(t)),
    classFormat: answers.classFormat !== null && instructor.class_formats.includes(answers.classFormat),
    region: answers.region !== null && instructor.regions.includes(answers.region),
    nationwide: answers.region !== null && !instructor.regions.includes(answers.region) && Boolean(instructor.nationwide),
  };
  const score =
    (matched.country ? w.country : 0) +
    matched.fields.length * w.field +
    matched.targets.length * w.target +
    (matched.classFormat ? w.classFormat : 0) +
    (matched.region ? w.region : matched.nationwide ? w.region / 2 : 0);
  return { instructor, score, matched };
}

const byScore = <T extends Candidate>(a: Match<T>, b: Match<T>) => b.score - a.score;

export function recommend<T extends Candidate>(
  answers: Answers,
  instructors: T[],
  settings: Settings = RECOMMEND_SETTINGS,
): Recommendation<T> {
  const all = instructors.map((i) => evaluate(answers, i, settings));

  // 조건에 맞는 강사: (설정에 따라) 국적이 같고, 분야가 하나 이상 겹치는 강사
  const strict = all.filter(
    (m) =>
      (!settings.requireCountryMatch || answers.country === null || m.matched.country) &&
      (answers.fields.length === 0 || m.matched.fields.length > 0),
  );
  if (strict.length > 0) return { matches: strict.sort(byScore), relaxed: false };

  // 0명이면 조건을 완화: 하나라도 겹치는 강사를 점수순으로, 그것도 없으면 전체에서 일부
  const anyOverlap = all.filter((m) => m.score > 0).sort(byScore);
  const fallback = (anyOverlap.length > 0 ? anyOverlap : all).slice(0, settings.fallbackLimit);
  return { matches: fallback, relaxed: true };
}
