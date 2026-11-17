"use client";

// 로그인 없는 폼 안에 넣는 스팸 방지용 숨김 칸. 서버에서는 lib/spam.ts 의 looksLikeSpam() 으로 확인한다.
import { useEffect, useRef } from "react";
import { HONEYPOT_FIELD, STARTED_AT_FIELD } from "@/lib/spam-fields";

export function SpamGuard() {
  const startedAt = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (startedAt.current) startedAt.current.value = String(Date.now());
  }, []);

  return (
    <>
      {/* 사람에게는 보이지 않는 칸 */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          웹사이트 (비워 두세요)
          <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      {/* defaultValue 를 넣지 말 것: 화면을 다시 그릴 때 React 가 그 값으로 되돌려서 기록한 시간이 지워진다 */}
      <input ref={startedAt} type="hidden" name={STARTED_AT_FIELD} />
    </>
  );
}
