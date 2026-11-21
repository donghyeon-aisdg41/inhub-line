/** 사진이 없을 때 보여줄 이름 첫 글자. '[테스트] 린' 처럼 괄호·기호로 시작해도 첫 글자(린)를 찾는다. */
export function nameInitial(name: string) {
  const withoutTags = name.replace(/\[[^\]]*\]/g, "").trim();
  const match = withoutTags.match(/[\p{L}\p{N}]/u);
  return match ? match[0].toUpperCase() : "?";
}
