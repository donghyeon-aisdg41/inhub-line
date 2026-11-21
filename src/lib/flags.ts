// 나라 코드(VN) → 국기 이모지(🇻🇳). 대부분의 휴대폰에서 국기로 보인다 (윈도우 PC는 글자로 보일 수 있음).
export function flagEmoji(countryCode: string) {
  return countryCode
    .toUpperCase()
    .replace(/[A-Z]/g, (c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65));
}

/** 수업 분야 아이콘 (메인 카테고리 버튼) */
export const FIELD_ICONS: Record<string, string> = {
  multicultural_education: "🌏",
  culture_experience: "🎨",
  booth_experience: "🎪",
  large_lecture: "🎤",
  book_concert: "📚",
  meet_the_author: "✍️",
  other: "✨",
};
