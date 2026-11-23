// '오늘 할 일' 목록: 연락할 곳 카드(전화·문자·연락했어요·자세히 보기)
import Link from "next/link";
import { markContacted } from "./actions";
import { PhoneLinks } from "@/components/admin/PhoneLinks";
import { formatDateTime } from "@/lib/dates";

export type Todo = {
  kind: "request" | "application";
  id: string;
  createdAt: string;
  title: string; // 기관명 또는 지원자 이름
  lines: string[]; // 한눈에 볼 요약
  message: string | null;
  phone: string;
  href: string;
};

export default function TodoList({ todos, now }: { todos: Todo[]; now: number }) {
  return (
    <>
      {todos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <p className="text-3xl" aria-hidden>
            🎉
          </p>
          <p className="mt-2 font-bold">새로 들어온 강의 요청과 지원이 없어요.</p>
          <p className="mt-1 text-sm text-ink-muted">새로 들어오면 여기에 보이고, 메일로도 알려 드려요.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {todos.map((t) => (
            <li key={`${t.kind}-${t.id}`} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center gap-2">
                <KindBadge kind={t.kind} />
                <span className="text-sm text-ink-muted" title={formatDateTime(t.createdAt)}>
                  {timeAgo(t.createdAt, now)}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <p className="text-lg font-bold">{t.title}</p>
                {t.lines.map((line) => (
                  <p key={line} className="text-sm text-ink-muted">
                    {line}
                  </p>
                ))}
                {t.message && <p className="mt-1 line-clamp-2 text-sm">“{t.message}”</p>}
              </div>

              <PhoneLinks phone={t.phone} size="lg" />

              <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
                <form action={markContacted}>
                  <input type="hidden" name="kind" value={t.kind} />
                  <input type="hidden" name="id" value={t.id} />
                  <input type="hidden" name="name" value={t.title} />
                  <button
                    type="submit"
                    className="inline-flex min-h-11 items-center rounded-lg bg-brand px-4 text-base font-bold text-on-brand hover:brightness-110"
                  >
                    ✅ 연락했어요
                  </button>
                </form>
                <Link
                  href={t.href}
                  className="inline-flex min-h-11 items-center rounded-lg px-4 text-base font-bold text-ink-muted hover:bg-canvas hover:text-ink"
                >
                  자세히 보기 →
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function KindBadge({ kind }: { kind: Todo["kind"] }) {
  return kind === "request" ? (
    <span className="rounded-full bg-info-soft px-2.5 py-0.5 text-sm font-bold text-info">🏫 강의 요청</span>
  ) : (
    <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-sm font-bold text-accent">🙋 일자리 지원</span>
  );
}

/** '방금', '3시간 전', '2일 전' */
function timeAgo(iso: string, now: number) {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "방금";
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  return days >= 3 ? `${days}일 전 · 오래 기다렸어요` : `${days}일 전`;
}
