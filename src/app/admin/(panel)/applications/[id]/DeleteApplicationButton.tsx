"use client";

import { deleteApplication } from "../actions";

/** 스팸·테스트 지원 정리용. 실제 지원은 지우지 말고 '반려'로 두는 걸 권한다. */
export default function DeleteApplicationButton({ id, name }: { id: string; name: string }) {
  return (
    <form
      action={deleteApplication}
      onSubmit={(event) => {
        if (
          !confirm(
            `‘${name}’ 님의 지원을 삭제할까요?\n삭제하면 되돌릴 수 없어요. 실제 지원이라면 삭제 대신 ‘반려’로 바꾸는 걸 권해요.`,
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-sm font-medium text-danger hover:underline">
        이 지원 삭제하기 (스팸·테스트용)
      </button>
    </form>
  );
}
