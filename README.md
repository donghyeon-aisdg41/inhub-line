# InHub

아시안허브 소속 이주민 강사와 수업이 필요한 기관을 연결하는 웹 플랫폼.
기획과 결정사항: [`CLAUDE.md`](CLAUDE.md), [`docs/기획.md`](docs/기획.md)

## 실행

```bash
npm install
cp .env.example .env.local   # 값 채우기 (아래 'Supabase 세팅' 참고)
npm run dev                  # http://localhost:3000
```

## 폴더 구조

```
src/
├─ app/                    페이지 (주소 = 폴더 경로, 사이트맵 그대로)
│  ├─ find/ request/ instructors/   수요자(기관)
│  ├─ jobs/                         이주민 강사
│  └─ admin/                        관리자 (로그인 필요)
├─ components/
│  ├─ ui/                  버튼, 카드, 선택지, 입력창, 태그 같은 공통 컴포넌트
│  └─ layout/              Footer 등 레이아웃
├─ lib/
│  ├─ constants/
│  │  ├─ options.ts        선택지 상수 (분야, 21개국, 대상, 인원, 지역, 수업 형태, 예산, 상태값, 추천 설정)
│  │  └─ site.ts           아시안허브 연락처·오픈채팅 링크
│  └─ supabase/            DB 호출 클라이언트 (client.ts=브라우저, server.ts=서버)
├─ types/database.ts       DB 행 타입
└─ proxy.ts                /admin 접근 제한 (Next.js 16의 Middleware)
supabase/schema.sql        테이블·RLS·스토리지 생성 SQL
```

## Supabase 세팅

1. supabase.com 에서 새 프로젝트 생성 (리전: Northeast Asia (Seoul))
2. **SQL Editor** → `supabase/schema.sql` 전체 붙여넣기 → Run
3. **Authentication → Sign In / Providers**: "Allow new users to sign up" 끄기 (회원가입 막기)
4. **Authentication → Users → Add user → Create new user**: 관리자 이메일·비밀번호 입력, "Auto Confirm User" 체크
5. **SQL Editor**: `schema.sql` 맨 아래 '관리자 지정' SQL의 주석을 풀고 이메일을 바꿔서 실행
6. **Project Settings → API Keys**: Publishable key 복사, **Data API**(또는 Project Settings 첫 화면): Project URL 복사
7. `.env.local` 에 붙여넣기 → `npm run dev` 다시 시작

## 참고

- 방문자는 강의 요청·지원을 등록만 할 수 있고 다시 읽을 수 없다. 그래서 등록할 때 `.insert(...)` 뒤에 `.select()` 를 붙이면 안 된다.
- 연락처는 숫자만 저장한다 (예: `01012345678`). 폼에서 하이픈을 지우고 넣을 것.
- 같은 연락처로 10분 안에 다시 제출하면 DB가 `TOO_MANY_SUBMISSIONS` 오류를 낸다. 같은 공고에 같은 연락처로 두 번 지원하면 중복 오류(23505)가 난다.
