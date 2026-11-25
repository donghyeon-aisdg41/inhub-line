// 사진이 없는 강사 자리에 넣는 나라 그림 (public/countries/국가코드.svg). 실제 사진이 아니라 꾸밈 그림이다.
// 그림이 없는 나라면 예전처럼 이름 첫 글자를 보여 준다. 부모에 relative 와 크기가 있어야 한다.
import Image from "next/image";
import { cn } from "@/lib/cn";
import { COUNTRIES, valuesOf } from "@/lib/constants/options";
import { nameInitial } from "@/lib/initial";

export function CountryArt({ country, name, className }: { country: string; name: string; className?: string }) {
  if (!(valuesOf(COUNTRIES) as string[]).includes(country)) {
    return (
      <span className="flex size-full items-center justify-center text-xl font-bold text-ink-muted" aria-hidden>
        {nameInitial(name)}
      </span>
    );
  }
  // 이름과 나라는 옆에 글로 나오므로 화면 읽기 프로그램에는 읽히지 않게 한다 (alt="")
  return <Image src={`/countries/${country}.svg`} alt="" fill unoptimized className={cn("object-cover", className)} />;
}
