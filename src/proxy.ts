// Next.js 16의 Proxy (예전 이름: Middleware). 화면 이동 전 단계의 '1차 확인'이다.
// 1) 관리자 화면: 로그인 세션 갱신 + 관리자만 들어오게 (실제 데이터 보호는 Supabase RLS가 맡는다)
// 2) 방문자 화면: 언어 정하기
//    - /en/jobs 처럼 언어 코드가 있으면 그 언어 (고른 언어를 쿠키에 기억)
//    - /jobs 처럼 없으면: 기억한 언어(쿠키)나 브라우저 언어가 한국어가 아니면 그 언어 주소로 보내고,
//      한국어면 안에서만 /ko/jobs 로 바꿔서 보여준다 (주소창은 /jobs 그대로)
import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, localizePath, type Locale } from "@/i18n/config";
import { updateSession } from "@/lib/supabase/proxy";

const ONE_YEAR = 60 * 60 * 24 * 365;

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) return updateSession(request);

  const first = pathname.split("/")[1];

  // 공유 미리보기 이미지는 Next.js 가 /ko/... 주소로 만들어 주므로 그대로 보여준다
  if (first === DEFAULT_LOCALE && pathname.includes("/opengraph-image")) return NextResponse.next();

  // /ko/jobs → /jobs (한국어 주소는 하나로)
  if (first === DEFAULT_LOCALE) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(DEFAULT_LOCALE.length + 1) || "/";
    return remember(NextResponse.redirect(url), DEFAULT_LOCALE);
  }

  // /en/jobs → 그대로 보여주고 언어를 기억
  if (isLocale(first)) return remember(NextResponse.next(), first);

  // /jobs → 기억한 언어 또는 브라우저 언어
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  const preferred: Locale = isLocale(saved) ? saved : fromAcceptLanguage(request.headers.get("accept-language"));
  if (preferred !== DEFAULT_LOCALE) {
    const url = request.nextUrl.clone();
    url.pathname = localizePath(preferred, pathname);
    url.search = search;
    return NextResponse.redirect(url);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

function remember(response: NextResponse, locale: Locale) {
  response.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: ONE_YEAR, sameSite: "lax" });
  return response;
}

/** 브라우저 언어 설정(Accept-Language)에서 우리가 지원하는 첫 언어. 없으면 한국어. */
function fromAcceptLanguage(header: string | null): Locale {
  if (!header) return DEFAULT_LOCALE;
  const wanted = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: tag.toLowerCase(), q: q ? Number(q) : 1 };
    })
    .filter((w) => w.tag && w.q > 0)
    .sort((a, b) => b.q - a.q);

  for (const { tag } of wanted) {
    if (tag === "*") break;
    // 중국어: 대만·홍콩·번체는 번체, 그 밖은 간체
    if (tag.startsWith("zh")) return /zh-(tw|hk|mo|hant)/.test(tag) ? "zh-tw" : "zh";
    const base = tag.split("-")[0];
    if (base === "tl") return "fil"; // 타갈로그어 = 필리핀어
    if (isLocale(base)) return base;
  }
  return DEFAULT_LOCALE;
}

export const config = {
  matcher: [
    // 정적 파일, 이미지, 사이트 아이콘·공유 이미지는 건너뛴다
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|opengraph-image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
