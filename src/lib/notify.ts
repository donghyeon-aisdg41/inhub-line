// 관리자 메일 알림 (서버 전용). 새 강의 요청·일자리 지원이 들어오면 보낸다.
//
// 환경변수 (.env.local 과 Vercel 에 넣는다. GitHub 에는 올리지 않는다)
//   RESEND_API_KEY      Resend 에서 만든 키 (re_...). 비밀 값.
//   ADMIN_NOTIFY_EMAIL  알림을 받을 이메일. 여러 명이면 쉼표로 구분.
//   NOTIFY_FROM         (선택) 보내는 사람. 도메인을 연결하기 전에는 비워 두면 Resend 기본 주소를 쓴다.
//
// 개인정보를 메일 회사(Resend)에 최소한만 보내려고, 메일에는 연락처를 넣지 않고 관리자 화면 링크만 넣는다.
import "server-only";
import { after } from "next/server";

const RESEND_URL = "https://api.resend.com/emails";
const DEFAULT_FROM = "InHub 알림 <onboarding@resend.dev>";

/** 사이트 주소 (메일 속 링크용). Vercel 에서는 실제 주소, 내 컴퓨터에서는 localhost */
export function siteUrl() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}

type AdminMail = {
  subject: string;
  /** 메일 본문 줄 (제목: 값) */
  rows: [label: string, value: string][];
  /** 관리자 화면으로 가는 버튼 */
  link: { label: string; path: string };
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function render({ subject, rows, link }: AdminMail) {
  const href = `${siteUrl()}${link.path}`;
  const text = [subject, "", ...rows.map(([k, v]) => `${k}: ${v}`), "", `${link.label}: ${href}`].join("\n");
  const html = `
    <div style="font-family:'Malgun Gothic','Apple SD Gothic Neo',sans-serif;font-size:15px;color:#1f2937;max-width:520px">
      <p style="font-size:18px;font-weight:700;margin:0 0 16px">${escapeHtml(subject)}</p>
      <table style="border-collapse:collapse;margin-bottom:20px">
        ${rows
          .map(
            ([k, v]) =>
              `<tr><td style="padding:4px 16px 4px 0;color:#6b7280;white-space:nowrap">${escapeHtml(k)}</td><td style="padding:4px 0">${escapeHtml(v)}</td></tr>`,
          )
          .join("")}
      </table>
      <a href="${escapeHtml(href)}" style="display:inline-block;background:#0f766e;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:10px">${escapeHtml(link.label)}</a>
      <p style="color:#6b7280;font-size:13px;margin-top:24px">InHub에서 자동으로 보낸 메일이에요. 연락처는 관리자 화면에서 확인해 주세요.</p>
    </div>`;
  return { text, html };
}

async function send(mail: AdminMail) {
  const key = process.env.RESEND_API_KEY;
  const to = (process.env.ADMIN_NOTIFY_EMAIL ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (!key || to.length === 0) {
    console.warn("[메일 알림] RESEND_API_KEY 또는 ADMIN_NOTIFY_EMAIL 이 없어서 보내지 않았어요:", mail.subject);
    return;
  }

  const { text, html } = render(mail);
  const res = await fetch(RESEND_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.NOTIFY_FROM || DEFAULT_FROM, to, subject: mail.subject, text, html }),
  });
  if (!res.ok) {
    console.error("[메일 알림] 보내지 못했어요:", res.status, await res.text());
  }
}

/**
 * 관리자에게 메일 알림을 '예약'한다. 방문자 화면이 넘어간 뒤에 보내므로 폼이 느려지지 않고,
 * 메일이 실패해도 요청·지원 저장에는 영향이 없다.
 */
export function notifyAdmin(mail: AdminMail) {
  after(async () => {
    try {
      await send(mail);
    } catch (error) {
      console.error("[메일 알림] 오류:", error);
    }
  });
}
