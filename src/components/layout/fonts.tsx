// 글꼴: 원티드 산스 (조원 디자인과 같은 글꼴). 버전을 고정해서 불러온다.
// 한국어·영어 외 글자(태국어, 아랍어 등)는 기기에 있는 글꼴로 자동으로 보인다.
const WANTED_SANS = "https://cdn.jsdelivr.net/npm/wanted-sans@1.0.3/fonts/webfonts/variable/split/WantedSansVariable.min.css";

export function FONT_LINKS() {
  return (
    <>
      <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
      <link rel="stylesheet" href={WANTED_SANS} precedence="default" />
    </>
  );
}
