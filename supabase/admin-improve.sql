-- ============================================================
-- 관리자 화면 개선 (매칭 강사 · 요청-공고 연결 · 메모 기록 · 강사 보관함)
-- Supabase SQL Editor 에 통째로 붙여넣고 한 번만 실행한다. 여러 번 실행해도 괜찮다.
-- (schema.sql 의 '10. 관리자 화면 개선' 과 같은 내용)
-- ============================================================

-- 강의 요청: 실제로 보내기로 한 강사 (희망 강사 instructor_id 와 별개)
alter table public.lecture_requests
  add column if not exists matched_instructor_id uuid references public.instructor_profiles (id) on delete set null;

-- 공고: 어느 강의 요청에서 나온 공고인지 (요청이 지워져도 공고는 남김)
alter table public.job_posts
  add column if not exists request_id uuid references public.lecture_requests (id) on delete set null;
create index if not exists job_posts_request_idx on public.job_posts (request_id);

-- 강사 프로필: 보관함 (삭제 대신 보관. 보관한 프로필은 비공개)
alter table public.instructor_profiles
  add column if not exists archived_at timestamptz;

-- 관리자 메모·상태 변경 기록 (한 칸 덮어쓰기 대신 날짜별로 쌓는다)
create table if not exists public.admin_notes (
  id              uuid primary key default gen_random_uuid(),
  request_id      uuid references public.lecture_requests (id) on delete cascade,
  application_id  uuid references public.applications (id) on delete cascade,
  kind            text not null default 'memo' check (kind in ('memo', 'status')), -- memo: 메모, status: 상태 변경 기록
  body            text not null check (char_length(body) between 1 and 2000),
  created_by      text,                                         -- 남긴 관리자 이메일
  created_at      timestamptz not null default now(),
  constraint admin_notes_one_target check ((request_id is null) <> (application_id is null))
);
create index if not exists admin_notes_request_idx on public.admin_notes (request_id, created_at desc);
create index if not exists admin_notes_application_idx on public.admin_notes (application_id, created_at desc);

alter table public.admin_notes enable row level security;
revoke all on public.admin_notes from anon;
grant select, insert, delete on public.admin_notes to authenticated;

drop policy if exists "관리자: 메모 전체 관리" on public.admin_notes;
create policy "관리자: 메모 전체 관리" on public.admin_notes
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 방문자가 강의 요청을 보낼 때 매칭 강사를 미리 채울 수 없게
drop policy if exists "방문자: 강의 요청 등록" on public.lecture_requests;
create policy "방문자: 강의 요청 등록" on public.lecture_requests
  for insert to anon, authenticated
  with check (
    status = 'received'
    and admin_memo is null
    and matched_instructor_id is null
  );
