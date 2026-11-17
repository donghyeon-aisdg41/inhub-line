"use client";

// 로그인 없는 폼 안에 넣는 스팸 방지용 숨김 칸. 서버에서는 lib/spam.ts 의 looksLikeSpam() 으로 확인한다.
import { useEffect, useRef } from "react";
import { HONEYPOT_FIELD, STARTED_AT_FIELD } from "@/lib/spam-fields";

/**
 * startedAt: 서버가 화면을 만들 때의 시각(Date.now()). 넘기면 그 값을 그대로 쓴다.
 *   자바스크립트가 준비되기 전에 제출해도(느린 휴대폰 등) 값이 들어가므로 넘기는 것을 권장한다.
 *   넘기지 않으면 화면이 뜬 뒤 브라우저가 시간을 채운다(그 전에 제출하면 스팸으로 처리된다).
 */
export function SpamGuard({ startedAt }: { startedAt?: number } = {}) {
  const startedAtInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (startedAt === undefined && startedAtInput.current) startedAtInput.current.value = String(Date.now());
  }, [startedAt]);

  return (
    <>
      {/* 사람에게는 보이지 않는 칸 */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          웹사이트 (비워 두세요)
          <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      {startedAt !== undefined ? (
        <input type="hidden" name={STARTED_AT_FIELD} value={String(startedAt)} />
      ) : (
        // defaultValue 를 넣지 말 것: 화면을 다시 그릴 때 React 가 그 값으로 되돌려서 기록한 시간이 지워진다
        <input ref={startedAtInput} type="hidden" name={STARTED_AT_FIELD} />
      )}
    </>
  );
}
