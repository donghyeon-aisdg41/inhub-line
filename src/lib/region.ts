// 주소 글자에서 시·도 알아내기. 공고 장소에 시·도가 이미 적혀 있으면 지역 이름을 앞에 또 붙이지 않으려고 쓴다.
import type { Region } from "@/lib/constants/options";

/** 주소 맨 앞에 올 수 있는 시·도 이름 (줄임말·정식 이름 모두) → REGIONS 값 */
const PREFIXES: [RegExp, Region][] = [
  [/^서울/, "seoul"],
  [/^부산/, "busan"],
  [/^대구/, "daegu"],
  [/^인천/, "incheon"],
  [/^광주/, "gwangju"],
  [/^대전/, "daejeon"],
  [/^울산/, "ulsan"],
  [/^세종/, "sejong"],
  [/^경기/, "gyeonggi"],
  [/^강원/, "gangwon"],
  [/^(충북|충청북도)/, "chungbuk"],
  [/^(충남|충청남도)/, "chungnam"],
  [/^(전북|전라북도)/, "jeonbuk"],
  [/^(전남|전라남도)/, "jeonnam"],
  [/^(경북|경상북도)/, "gyeongbuk"],
  [/^(경남|경상남도)/, "gyeongnam"],
  [/^제주/, "jeju"],
];

/** '경상북도 구미시 …' → 'gyeongbuk'. 시·도로 시작하지 않으면 null */
export function regionInAddress(address: string | null | undefined): Region | null {
  const text = (address ?? "").trim();
  return PREFIXES.find(([re]) => re.test(text))?.[1] ?? null;
}

/**
 * 목록에 보일 '어디서': 장소가 이미 시·도로 시작하면 장소만, 아니면 '지역 이름 + 장소'.
 * 예) ('서울', '서울 마포구 ○○초') → '서울 마포구 ○○초' / ('서울', '마포구 ○○초') → '서울 마포구 ○○초'
 */
export function placeWithRegion(regionLabel: string | null | undefined, place: string | null | undefined) {
  if (place && regionInAddress(place)) return place.trim();
  return [regionLabel, place].filter(Boolean).join(" ");
}
