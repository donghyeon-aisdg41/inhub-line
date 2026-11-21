// 강사 프로필 카드 이미지 (공유용). 소개팅 앱 카드처럼: 큰 사진 + 이름 → 한 줄 소개 → 칩 → 로고·QR
//   portrait  : 1080×1350 — '프로필 공유' 버튼으로 저장·전송하는 카드
//   landscape : 1200×630  — 카카오톡 등에 링크를 보낼 때 보이는 미리보기
// 이미지 안 글자는 한국어로 쓴다 (강사 소개 글이 한국어라서). 한글 글꼴은 Google Fonts 에서 필요한 글자만 받아 온다.
import "server-only";
import { ImageResponse } from "next/og";
import QRCode from "qrcode";
import { COUNTRIES, FIELDS, REGIONS, labelOf } from "@/lib/constants/options";
import type { PublicInstructor } from "@/lib/data/public-instructors";
import { nameInitial } from "@/lib/initial";
import { photoUrl } from "@/lib/photos";

export const PORTRAIT = { width: 1080, height: 1350 } as const;
export const LANDSCAPE = { width: 1200, height: 630 } as const;

const C = {
  bg: "#1a1a1a",
  surface: "#292929",
  raised: "#343434",
  line: "#3a3a3a",
  ink: "#f4f4f4",
  muted: "#a3a8a5",
  green: "#00d936",
  greenSoft: "#12301b",
  pink: "#f6bffa",
  dark: "#0d0f0e",
};

/** 카드에 쓸 글자들을 정리 (칩은 최대 7개) */
function cardText(i: PublicInstructor, activityCount: number) {
  const country = labelOf(COUNTRIES, i.nationality);
  const keywords = i.keywords.slice(0, 4).map((k) => `#${k}`);
  const fields = i.fields.slice(0, 7 - keywords.length).map((f) => labelOf(FIELDS, f));
  const regions = i.regions.map((r) => labelOf(REGIONS, r));
  const regionText = regions.length > 2 ? `${regions.slice(0, 2).join(", ")} 외 ${regions.length - 2}곳` : regions.join(", ");
  const stats = [activityCount > 0 && `수업 현장 ${activityCount}회`, regionText && `수업 가능 지역 ${regionText}`].filter(
    Boolean,
  ) as string[];
  const intro = i.intro && i.intro.length > 70 ? `${i.intro.slice(0, 68)}…` : (i.intro ?? "");
  return { country, keywords, fields, stats, intro, initial: nameInitial(i.nickname) };
}

/** Google Fonts 에서 필요한 글자만 담은 글꼴(ttf) 받기 */
async function loadFont(weight: 400 | 700, text: string) {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@${weight}&text=${encodeURIComponent(text)}`,
  ).then((r) => r.text());
  const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
  if (!url) throw new Error("글꼴을 불러오지 못했어요");
  return fetch(url).then((r) => r.arrayBuffer());
}

/** 강사 사진을 data URL 로 (jpg·png 만. webp 는 이미지 만들기 도구가 못 읽어서 이니셜로 대신한다) */
async function loadPhoto(path: string | null) {
  const url = photoUrl(path);
  if (!url) return null;
  try {
    const res = await fetch(url);
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/image\/(jpeg|png)/.test(type)) return null;
    const base64 = Buffer.from(await res.arrayBuffer()).toString("base64");
    return `data:${type};base64,${base64}`;
  } catch {
    return null;
  }
}

function Chip({ text, tone }: { text: string; tone: "green" | "gray" }) {
  return (
    <div
      style={{
        display: "flex",
        padding: "10px 24px",
        borderRadius: 999,
        fontSize: 30,
        fontWeight: 700,
        background: tone === "green" ? C.greenSoft : C.raised,
        color: tone === "green" ? C.green : C.ink,
      }}
    >
      {text}
    </div>
  );
}

function Logo({ size }: { size: number }) {
  return (
    <div style={{ display: "flex", fontSize: size, fontWeight: 700, letterSpacing: -2 }}>
      <span style={{ color: "#ffffff" }}>In</span>
      <span style={{ color: C.pink }}>Hub</span>
    </div>
  );
}

export async function renderProfileCard({
  instructor: i,
  activityCount,
  profileUrl,
  variant,
}: {
  instructor: PublicInstructor;
  activityCount: number;
  profileUrl: string;
  variant: "portrait" | "landscape";
}) {
  const t = cardText(i, activityCount);
  const allText = [
    i.nickname,
    t.country,
    t.intro,
    ...t.keywords,
    ...t.fields,
    ...t.stats,
    t.initial,
    "InHubQR로 프로필 보기아시안허브 이주민 강사",
  ].join("");
  const [regular, bold, photo, qr] = await Promise.all([
    loadFont(400, allText),
    loadFont(700, allText),
    loadPhoto(i.photo_path),
    variant === "portrait" ? QRCode.toDataURL(profileUrl, { margin: 1, width: 360, color: { dark: C.dark } }) : null,
  ]);
  const fonts = [
    { name: "Noto Sans KR", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Noto Sans KR", data: bold, weight: 700 as const, style: "normal" as const },
  ];

  const photoBox = (w: number, h: number, initialSize: number) =>
    photo ? (
      // eslint-disable-next-line @next/next/no-img-element -- 이미지 생성 도구(ImageResponse) 안에서는 <img> 를 쓴다
      <img src={photo} width={w} height={h} style={{ width: w, height: h, objectFit: "cover" }} alt="" />
    ) : (
      <div
        style={{
          display: "flex",
          width: w,
          height: h,
          alignItems: "center",
          justifyContent: "center",
          background: `linear-gradient(135deg, ${C.greenSoft}, ${C.surface})`,
          color: C.green,
          fontSize: initialSize,
          fontWeight: 700,
        }}
      >
        {t.initial}
      </div>
    );

  const chips = (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
      {t.keywords.map((k) => (
        <Chip key={k} text={k} tone="gray" />
      ))}
      {t.fields.map((f) => (
        <Chip key={f} text={f} tone="green" />
      ))}
    </div>
  );

  if (variant === "landscape") {
    return new ImageResponse(
      (
        <div style={{ display: "flex", width: "100%", height: "100%", background: C.bg, fontFamily: "Noto Sans KR", color: C.ink }}>
          {photoBox(LANDSCAPE.height, LANDSCAPE.height, 220)}
          <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "56px 56px 44px", gap: 22 }}>
            <div style={{ display: "flex", alignSelf: "flex-start", padding: "8px 22px", borderRadius: 999, background: C.green, color: C.dark, fontSize: 26, fontWeight: 700 }}>
              {t.country}
            </div>
            <div style={{ display: "flex", fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>{i.nickname}</div>
            {t.intro && <div style={{ display: "flex", fontSize: 28, lineHeight: 1.45, color: C.muted }}>{t.intro}</div>}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {[...t.keywords, ...t.fields].slice(0, 4).map((c) => (
                <div key={c} style={{ display: "flex", padding: "6px 18px", borderRadius: 999, background: C.raised, fontSize: 22, fontWeight: 700 }}>
                  {c}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", marginTop: "auto", alignItems: "center", gap: 16 }}>
              <Logo size={40} />
              <div style={{ display: "flex", fontSize: 22, color: C.muted }}>아시안허브 이주민 강사</div>
            </div>
          </div>
        </div>
      ),
      { ...LANDSCAPE, fonts },
    );
  }

  const PHOTO_H = 720;
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: C.bg, fontFamily: "Noto Sans KR", color: C.ink }}>
        {/* 1순위: 큰 사진 + 이름 */}
        <div style={{ display: "flex", position: "relative", width: PORTRAIT.width, height: PHOTO_H }}>
          {photoBox(PORTRAIT.width, PHOTO_H, 300)}
          <div
            style={{
              display: "flex",
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 360,
              background: "linear-gradient(180deg, rgba(26,26,26,0) 0%, rgba(26,26,26,0.85) 60%, #1a1a1a 100%)",
            }}
          />
          <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 64, right: 64, bottom: 36, gap: 18 }}>
            <div style={{ display: "flex", alignSelf: "flex-start", padding: "10px 26px", borderRadius: 999, background: C.green, color: C.dark, fontSize: 30, fontWeight: 700 }}>
              {t.country}
            </div>
            <div style={{ display: "flex", fontSize: 96, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>{i.nickname}</div>
          </div>
        </div>

        {/* 2·3순위: 한 줄 소개, 숫자, 칩 */}
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "28px 64px 0", gap: 26 }}>
          {t.intro && <div style={{ display: "flex", fontSize: 38, lineHeight: 1.45 }}>{t.intro}</div>}
          {t.stats.length > 0 && (
            <div style={{ display: "flex", fontSize: 28, color: C.muted }}>{t.stats.join("  ·  ")}</div>
          )}
          {chips}
        </div>

        {/* 하단: 로고 + QR */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            margin: "0 64px",
            padding: "28px 0 44px",
            borderTop: `2px solid ${C.line}`,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <Logo size={64} />
            <div style={{ display: "flex", fontSize: 26, color: C.muted }}>아시안허브 이주민 강사</div>
          </div>
          {qr && (
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ display: "flex", fontSize: 24, color: C.muted }}>QR로 프로필 보기</div>
              <div style={{ display: "flex", padding: 10, borderRadius: 18, background: "#ffffff" }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse 안 */}
                <img src={qr} width={150} height={150} alt="" />
              </div>
            </div>
          )}
        </div>
      </div>
    ),
    { ...PORTRAIT, fonts },
  );
}
