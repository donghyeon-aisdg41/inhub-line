"use client";

import { deleteActivity } from "../actions";

/** 삭제하면 사진 파일도 같이 지워져서 되돌릴 수 없다. 잠시 숨기려면 '공개' 체크를 끄면 된다. */
export default function DeleteActivityButton({ id, instructorId, title }: { id: string; instructorId: string; title: string }) {
  return (
    <form
      action={deleteActivity}
      onSubmit={(event) => {
        if (!confirm(`‘${title}’ 활동을 삭제할까요?\n사진도 함께 지워져서 되돌릴 수 없어요. 잠시 숨기려면 ‘사이트에 공개하기’ 체크를 끄세요.`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="instructor_id" value={instructorId} />
      <button type="submit" className="text-sm font-medium text-danger hover:underline">
        이 활동 삭제하기
      </button>
    </form>
  );
}
