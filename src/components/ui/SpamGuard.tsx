"use client";

// 로그인 없는 폼 안에 넣는 스팸 방지용 숨김 칸. 서버에서는 lib/spam.ts 의 looksLikeSpam() 으로 확인한다.
import { useEffect, useState } from "react";
import { HONEYPOT_FIELD, STARTED_AT_FIELD } from "@/lib/spam-fields";

export function SpamGuard() {
  // '폼을 연 시간'은 React 상태로 들고 있는다. 칸에 직접 값을 넣으면, 오류가 난 뒤 폼이 다시 그려질 때
  // React 가 빈 기본값으로 덮어써서 다음 제출이 스팸으로 처리(저장 안 됨)되기 때문이다.
  const [startedAt, setStartedAt] = useState("");

  useEffect(() => {
    // 서버에서 그린 화면과 맞추려고 화면이 뜬 뒤에 한 번만 시간을 넣는다
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStartedAt(String(Date.now()));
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
      <input type="hidden" name={STARTED_AT_FIELD} value={startedAt} />
    </>
  );
}
