// 언어별 문구 불러오기. 고른 언어 하나만 불러온다.
import type { Locale } from "../config";
import type { Messages } from "./ko";

const loaders: Record<Locale, () => Promise<{ default: Messages }>> = {
  ko: () => import("./ko"),
  en: () => import("./en"),
  vi: () => import("./vi"),
  zh: () => import("./zh"),
  "zh-tw": () => import("./zh-tw"),
  ru: () => import("./ru"),
  es: () => import("./es"),
  ar: () => import("./ar"),
  mn: () => import("./mn"),
  my: () => import("./my"),
  km: () => import("./km"),
  bn: () => import("./bn"),
  uz: () => import("./uz"),
  ja: () => import("./ja"),
  th: () => import("./th"),
  tr: () => import("./tr"),
  ms: () => import("./ms"),
  fil: () => import("./fil"),
  ky: () => import("./ky"),
};

export async function loadMessages(locale: Locale): Promise<Messages> {
  return (await loaders[locale]()).default;
}

export type { Messages };
