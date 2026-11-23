"use client";

import { deleteJob } from "../actions";

export default function DeleteJobButton({
  id,
  title,
  applicationCount,
}: {
  id: string;
  title: string;
  applicationCount: number;
}) {
  if (applicationCount > 0) {
    return (
      <p className="text-sm text-ink-muted">
        지원자가 {applicationCount}명 있어서 삭제할 수 없어요. 더 이상 받지 않으려면 공고 상태를 ‘마감’으로 바꾸세요.
      </p>
    );
  }

  return (
    <form
      action={deleteJob}
      onSubmit={(event) => {
        if (!confirm(`‘${title}’ 공고를 삭제할까요?\n삭제하면 되돌릴 수 없어요.`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-sm font-medium text-danger hover:underline">
        이 공고 삭제하기
      </button>
    </form>
  );
}
