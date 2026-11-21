// 카카오톡·메신저에 링크를 보낼 때 보이는 미리보기 이미지 (1200×630)
// 기본 글꼴에 한글이 없어서 이미지 안 글자는 영어로 쓴다. 한국어 제목·설명은 layout.tsx 의 metadata 가 함께 보인다.
import { ImageResponse } from "next/og";

export const alt = "InHub — 아시안허브 이주민 강사와 기관을 이어 드려요";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#000000",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "28px" }}>
          <div style={{ width: 72, height: 72, borderRadius: 36, border: "12px solid #00d936" }} />
          <div style={{ width: 72, height: 72, borderRadius: 36, border: "12px solid #ff8900", marginLeft: -40 }} />
        </div>
        <div style={{ display: "flex", fontSize: 120, fontWeight: 700, marginTop: 40 }}><span>In</span><span style={{ color: "#f6bffa" }}>Hub</span></div>
        <div style={{ fontSize: 40, marginTop: 12, opacity: 0.9 }}>
          Asian Hub · Migrant instructors for schools &amp; libraries
        </div>
      </div>
    ),
    size,
  );
}
