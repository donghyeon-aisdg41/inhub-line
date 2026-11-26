// 강사 프로필 카드 이미지 (공유용). 사이트와 같은 밝은 인허브 디자인: 로고 → 큰 사진(없으면 나라 그림) → 이름 → 한 줄 소개 → 칩 → QR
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

// 사이트 밝은 디자인과 같은 색 (globals.css)
const C = {
  canvas: "#f7f8fa",
  surface: "#ffffff",
  raised: "#f4f5f8",
  line: "#e3e4ea",
  ink: "#27242b",
  muted: "#68636b",
  navy: "#2a3152",
  navySoft: "#e8eaf2",
  pink: "#b83e61",
  hub: "#e04b83",
  pinkSoft: "#f5e6eb",
  dark: "#27242b",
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

/** 사이트에 있는 그림(나라 그림, 로고)을 data URL 로. 못 받으면 null */
async function loadAsset(origin: string, path: string) {
  try {
    const res = await fetch(new URL(path, origin));
    if (!res.ok) return null;
    const type = res.headers.get("content-type")?.split(";")[0] ?? "";
    if (!/^image\/(png|svg\+xml)$/.test(type)) return null;
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

function Chip({ text, tone, size = 30 }: { text: string; tone: "pink" | "gray" | "navy"; size?: number }) {
  const colors = { pink: [C.pinkSoft, C.pink], gray: [C.raised, C.ink], navy: [C.navySoft, C.navy] }[tone];
  return (
    <div
      style={{
        display: "flex",
        padding: `${Math.round(size / 3)}px ${Math.round(size * 0.8)}px`,
        borderRadius: 999,
        fontSize: size,
        fontWeight: 700,
        background: colors[0],
        color: colors[1],
      }}
    >
      {text}
    </div>
  );
}

/** 인허브 로고 (그림을 못 받으면 글자로) */
function Logo({ src, height }: { src: string | null; height: number }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- ImageResponse 안
    return <img src={src} height={height} width={Math.round((height * 840) / 274)} alt="" />;
  }
  return (
    <div style={{ display: "flex", fontSize: height, fontWeight: 700, letterSpacing: -2 }}>
      <span style={{ color: "#222222" }}>In</span>
      <span style={{ color: C.hub }}>Hub</span>
    </div>
  );
}

export async function renderProfileCard({
  instructor: i,
  activityCount,
  profileUrl,
  variant,
  style = "light",
}: {
  instructor: PublicInstructor;
  activityCount: number;
  profileUrl: string;
  variant: "portrait" | "landscape";
  /** 카드 모양 시안 (light: 밝은 인허브, navy: 남색 표지) */
  style?: "light" | "navy";
}) {
  const t = cardText(i, activityCount);
  const origin = new URL(profileUrl).origin;
  const allText = [
    i.nickname,
    t.country,
    t.intro,
    ...t.keywords,
    ...t.fields,
    ...t.stats,
    t.initial,
    "InHubQR로 프로필 보기아시안허브 이주민 강사카메라로 찍으면 강사 프로필이 열려요",
  ].join("");
  const [regular, bold, photo, art, logo, qr] = await Promise.all([
    loadFont(400, allText),
    loadFont(700, allText),
    loadPhoto(i.photo_path),
    // 사진이 없으면 사이트처럼 나라 그림을 쓴다
    i.photo_path ? null : loadAsset(origin, `/countries/${i.nationality}.svg`),
    loadAsset(origin, "/logo-card.png"),
    variant === "portrait" ? QRCode.toDataURL(profileUrl, { margin: 1, width: 360, color: { dark: C.navy } }) : null,
  ]);
  const fonts = [
    { name: "Noto Sans KR", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Noto Sans KR", data: bold, weight: 700 as const, style: "normal" as const },
  ];

  const picture = photo ?? art;
  const photoBox = (w: number, h: number, radius: number, initialSize: number) =>
    picture ? (
      // eslint-disable-next-line @next/next/no-img-element -- 이미지 생성 도구(ImageResponse) 안에서는 <img> 를 쓴다
      <img src={picture} width={w} height={h} style={{ width: w, height: h, objectFit: "cover", borderRadius: radius }} alt="" />
    ) : (
      <div
        style={{
          display: "flex",
          width: w,
          height: h,
          borderRadius: radius,
          alignItems: "center",
          justifyContent: "center",
          background: `linear-gradient(135deg, ${C.pinkSoft}, ${C.navySoft})`,
          color: C.pink,
          fontSize: initialSize,
          fontWeight: 700,
        }}
      >
        {t.initial}
      </div>
    );

  const chips = (size: number) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: Math.round(size / 2.2) }}>
      {t.fields.map((f) => (
        <Chip key={f} text={f} tone="pink" size={size} />
      ))}
      {t.keywords.map((k) => (
        <Chip key={k} text={k} tone="gray" size={size} />
      ))}
    </div>
  );

  const qrBlock = qr && (
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
        <div style={{ display: "flex", fontSize: 26, fontWeight: 700, color: C.ink }}>QR로 프로필 보기</div>
        <div style={{ display: "flex", fontSize: 21, color: C.muted }}>카메라로 찍으면 강사 프로필이 열려요</div>
      </div>
      <div style={{ display: "flex", padding: 10, borderRadius: 20, background: "#ffffff", border: `2px solid ${C.line}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse 안 */}
        <img src={qr} width={150} height={150} alt="" />
      </div>
    </div>
  );

  if (variant === "landscape") {
    // 카카오톡 등 링크 미리보기 (1200×630)
    return new ImageResponse(
      (
        <div style={{ display: "flex", width: "100%", height: "100%", background: C.canvas, fontFamily: "Noto Sans KR", color: C.ink, padding: 40, gap: 44 }}>
          {photoBox(550, 550, 36, 200)}
          <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingTop: 14, gap: 20 }}>
            <Logo src={logo} height={44} />
            <div style={{ display: "flex", alignSelf: "flex-start", marginTop: 14 }}>
              <Chip text={t.country} tone="navy" size={26} />
            </div>
            <div style={{ display: "flex", fontSize: 62, fontWeight: 700, lineHeight: 1.1, letterSpacing: -1 }}>{i.nickname}</div>
            {t.intro && <div style={{ display: "flex", fontSize: 28, lineHeight: 1.45, color: C.muted }}>{t.intro}</div>}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: "auto" }}>
              {t.fields.slice(0, 3).map((f) => (
                <Chip key={f} text={f} tone="pink" size={22} />
              ))}
            </div>
          </div>
        </div>
      ),
      { ...LANDSCAPE, fonts },
    );
  }

  if (style === "navy") {
    // 시안 B: 위쪽은 남색 표지(메인 '맞춤 강사 찾기' 카드 색), 아래는 흰 바탕
    return new ImageResponse(
      (
        <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: C.surface, fontFamily: "Noto Sans KR", color: C.ink }}>
          <div style={{ display: "flex", flexDirection: "column", background: C.navy, padding: "56px 64px 60px", gap: 34, borderRadius: "0 0 56px 56px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", padding: "12px 22px", borderRadius: 22, background: "#ffffff" }}>
                <Logo src={logo} height={46} />
              </div>
              <div style={{ display: "flex", fontSize: 26, color: "#ffffffcc" }}>아시안허브 이주민 강사</div>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 40 }}>
              {photoBox(380, 460, 40, 180)}
              <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 18, paddingBottom: 8 }}>
                <div style={{ display: "flex", alignSelf: "flex-start", padding: "10px 26px", borderRadius: 999, background: C.hub, color: "#ffffff", fontSize: 30, fontWeight: 700 }}>
                  {t.country}
                </div>
                <div style={{ display: "flex", fontSize: i.nickname.length > 6 ? 62 : 76, fontWeight: 700, lineHeight: 1.15, color: "#ffffff", letterSpacing: -2, wordBreak: "keep-all" }}>{i.nickname}</div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "44px 64px 0", gap: 24 }}>
            {t.intro && <div style={{ display: "flex", fontSize: 38, lineHeight: 1.45, fontWeight: 700 }}>{t.intro}</div>}
            {t.stats.length > 0 && <div style={{ display: "flex", fontSize: 28, color: C.muted }}>{t.stats.join("  ·  ")}</div>}
            {chips(30)}
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "flex-end", padding: "0 64px 48px" }}>{qrBlock}</div>
        </div>
      ),
      { ...PORTRAIT, fonts },
    );
  }

  // 시안 A: 밝은 인허브 (사이트 메인과 같은 연회색 바탕 + 흰 카드)
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: C.canvas, fontFamily: "Noto Sans KR", color: C.ink, padding: "48px 56px 44px", gap: 30 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Logo src={logo} height={58} />
          <div style={{ display: "flex", fontSize: 26, color: C.muted }}>아시안허브 이주민 강사</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, background: C.surface, borderRadius: 48, border: `2px solid ${C.line}`, padding: 28, gap: 26 }}>
          <div style={{ display: "flex", position: "relative" }}>
            {photoBox(912, 560, 34, 260)}
            <div style={{ display: "flex", position: "absolute", left: 24, top: 24, padding: "10px 26px", borderRadius: 999, background: C.navy, color: "#ffffff", fontSize: 30, fontWeight: 700 }}>
              {t.country}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", padding: "0 12px", gap: 18 }}>
            <div style={{ display: "flex", fontSize: 84, fontWeight: 700, lineHeight: 1.08, letterSpacing: -2, wordBreak: "keep-all" }}>{i.nickname}</div>
            {t.intro && <div style={{ display: "flex", fontSize: 34, lineHeight: 1.45, color: C.muted }}>{t.intro}</div>}
            {chips(27)}
            {t.stats.length > 0 && <div style={{ display: "flex", fontSize: 26, color: C.muted, marginTop: 4 }}>{t.stats.join("  ·  ")}</div>}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>{qrBlock}</div>
      </div>
    ),
    { ...PORTRAIT, fonts },
  );
}
