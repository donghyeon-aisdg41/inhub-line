// proxy.ts 에서 호출: 로그인 세션을 갱신하고, /admin 아래는 관리자만 들어오게 한다.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, supabaseKey, supabaseUrl } from "./env";

const ADMIN_LOGIN_PATH = "/admin/login";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  // 환경변수를 아직 넣지 않았으면 아무것도 하지 않는다 (처음 세팅할 때 화면이 깨지지 않게).
  if (!isSupabaseConfigured) return response;

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // getUser() 대신 getClaims(): 토큰 서명을 검증하면서 세션도 갱신한다.
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const isAdmin = claims?.app_metadata?.role === "admin";

  const { pathname } = request.nextUrl;
  const isAdminArea = pathname === "/admin" || pathname.startsWith("/admin/");

  const redirectTo = (path: string) => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = "";
    const redirect = NextResponse.redirect(url);
    // 갱신된 로그인 쿠키를 잃지 않도록 함께 넘긴다
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  // 이미 로그인한 관리자가 로그인 화면에 오면 대시보드로
  if (pathname === ADMIN_LOGIN_PATH && isAdmin) return redirectTo("/admin");

  // 관리자가 아니면 로그인 화면으로
  if (isAdminArea && pathname !== ADMIN_LOGIN_PATH && !isAdmin) return redirectTo(ADMIN_LOGIN_PATH);

  return response;
}
