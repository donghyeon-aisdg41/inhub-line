// 지원 폼 '이름' 선택칸에서 쓰는 값 (서버·브라우저 공용)

/** '목록에 없어요 (직접 쓰기)'를 골랐을 때의 값 */
export const NOT_IN_LIST = "other";

/** 선택칸에 보여 줄 강사 (공개된 프로필만) */
export type InstructorChoice = { id: string; nickname: string; nationality: string };
