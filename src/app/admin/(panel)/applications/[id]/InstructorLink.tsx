// 지원자 ↔ 강사 프로필 연결 (기록용, 자주 쓰지 않아서 '더 보기' 안에 접어 둔다)
import Link from "next/link";
import { setApplicationInstructor } from "../actions";
import { Select } from "@/components/ui/Field";
import { COUNTRIES, labelOf } from "@/lib/constants/options";

type InstructorChoice = { id: string; nickname: string; nationality: string; is_public: boolean };

export default function InstructorLink({
  id,
  instructorId,
  applicantNationality,
  instructors,
}: {
  id: string;
  instructorId: string | null;
  applicantNationality: string | null;
  instructors: InstructorChoice[];
}) {
  const sameCountry = instructors.filter((i) => i.nationality === applicantNationality);
  const others = instructors.filter((i) => i.nationality !== applicantNationality);
  const optionLabel = (i: InstructorChoice) =>
    `${i.nickname} (${labelOf(COUNTRIES, i.nationality)}${i.is_public ? "" : ", 비공개"})`;

  return (
    <details className="group rounded-xl border border-line bg-surface" open={!!instructorId || undefined}>
      <summary className="flex min-h-12 cursor-pointer items-center justify-between px-4 font-bold">
        더 보기: 강사 프로필 연결 (선택)
        <span className="text-ink-muted transition-transform group-open:rotate-180" aria-hidden>
          ▾
        </span>
      </summary>
      <form action={setApplicationInstructor} className="flex flex-col gap-3 border-t border-line px-4 py-4">
        <input type="hidden" name="id" value={id} />
        <p className="text-sm text-ink-muted">
          이 지원자가 이미 등록된 강사라면 프로필을 이어 둘 수 있어요. 기록용이라 지원자에게는 보이지 않고, 안 해도
          괜찮아요. 국적이 같은 강사가 위에 있어요. 프로필이 없으면{" "}
          <Link href="/admin/instructors/new" className="font-bold text-ink underline">
            새로 만들고
          </Link>{" "}
          돌아와서 연결하세요.
        </p>
        <label htmlFor="instructor_id" className="sr-only">
          연결할 강사 프로필
        </label>
        <Select id="instructor_id" name="instructor_id" defaultValue={instructorId ?? ""}>
          <option value="">연결 안 함</option>
          {sameCountry.length > 0 && (
            <optgroup label="같은 국적">
              {sameCountry.map((i) => (
                <option key={i.id} value={i.id}>
                  {optionLabel(i)}
                </option>
              ))}
            </optgroup>
          )}
          {others.length > 0 && (
            <optgroup label={sameCountry.length > 0 ? "다른 국적" : "전체 강사"}>
              {others.map((i) => (
                <option key={i.id} value={i.id}>
                  {optionLabel(i)}
                </option>
              ))}
            </optgroup>
          )}
        </Select>
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-ink px-4 font-bold hover:border-brand hover:text-brand sm:self-end"
        >
          연결 저장
        </button>
      </form>
    </details>
  );
}
