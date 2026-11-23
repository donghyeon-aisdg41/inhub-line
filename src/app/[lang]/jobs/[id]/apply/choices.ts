// 지원 폼 이름 선택칸에서 쓰는 값 (서버·브라우저 공용)

/** 이름을 직접 쓸 때의 값 (강사 목록을 못 불러와서 0명일 때만 쓴다) */
export const NOT_IN_LIST = "other";

/** 선택칸에 보여 줄 강사 (공개된 프로필만) */
export type InstructorChoice = { id: string; nickname: string; nationality: string };
