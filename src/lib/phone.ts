/** 연락처에서 숫자만 남기기 (DB에는 이 형태로 저장한다). 예: '010-1234-5678' → '01012345678' */
export function normalizePhone(input: string) {
  return input.replace(/\D/g, "");
}

/** DB 저장 규칙과 같은 검사: 숫자 9~11자리 */
export function isValidPhone(digits: string) {
  return /^[0-9]{9,11}$/.test(digits);
}

/** 화면 표시용 하이픈 넣기. 예: '01012345678' → '010-1234-5678' */
export function formatPhone(digits: string) {
  if (digits.startsWith("02")) {
    return digits.replace(/^(02)(\d{3,4})(\d{4})$/, "$1-$2-$3");
  }
  return digits.replace(/^(\d{3})(\d{3,4})(\d{4})$/, "$1-$2-$3");
}
