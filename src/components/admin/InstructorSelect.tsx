// 강사 고르기 선택칸. 국적이 같은 강사를 위 묶음에 둔다. (지원자 연결·요청의 보낼 강사 공용)
import { Select } from "@/components/ui/Field";
import { COUNTRIES, labelOf } from "@/lib/constants/options";
import type { InstructorChoice } from "@/lib/data/applications";

export function InstructorSelect({
  id,
  name,
  defaultValue,
  nationality,
  instructors,
  emptyLabel,
}: {
  id: string;
  name: string;
  defaultValue: string;
  /** 이 국적 강사를 위에 보여 준다 */
  nationality: string | null;
  instructors: InstructorChoice[];
  emptyLabel: string;
}) {
  const same = instructors.filter((i) => i.nationality === nationality);
  const others = instructors.filter((i) => i.nationality !== nationality);
  const label = (i: InstructorChoice) => `${i.nickname} (${labelOf(COUNTRIES, i.nationality)}${i.is_public ? "" : ", 비공개"})`;

  return (
    <Select id={id} name={name} defaultValue={defaultValue}>
      <option value="">{emptyLabel}</option>
      {same.length > 0 && (
        <optgroup label="같은 국적">
          {same.map((i) => (
            <option key={i.id} value={i.id}>
              {label(i)}
            </option>
          ))}
        </optgroup>
      )}
      {others.length > 0 && (
        <optgroup label={same.length > 0 ? "다른 국적" : "전체 강사"}>
          {others.map((i) => (
            <option key={i.id} value={i.id}>
              {label(i)}
            </option>
          ))}
        </optgroup>
      )}
    </Select>
  );
}
