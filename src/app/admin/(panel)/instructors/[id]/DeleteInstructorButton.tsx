"use client";

import { deleteInstructor } from "../actions";

/** 삭제는 되돌릴 수 없으니 한 번 더 묻는다. 잠시 숨기려면 '비공개'를 쓰면 된다. */
export default function DeleteInstructorButton({ id, nickname }: { id: string; nickname: string }) {
  return (
    <form
      action={deleteInstructor}
      onSubmit={(event) => {
        if (!confirm(`‘${nickname}’ 프로필을 삭제할까요?\n삭제하면 되돌릴 수 없어요. 잠시 숨기려면 ‘비공개’로 바꾸세요.`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-sm font-medium text-danger hover:underline">
        이 프로필 삭제하기
      </button>
    </form>
  );
}
