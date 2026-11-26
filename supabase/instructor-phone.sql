-- ============================================================
-- 일자리 지원: 전화번호로 등록된 강사 확인 (로그인 대신)
-- (schema.sql 6-4, 12 와 같은 내용. 이미 만든 DB에는 이 파일만 Supabase → SQL Editor 에서 한 번 실행)
--
-- 1) 강사 전화번호를 관리자만 읽을 수 있는 표(instructor_contacts)에 따로 둔다.
--    instructor_profiles 는 공개된 강사라면 방문자도 읽을 수 있어서 거기에 두면 안 된다.
-- 2) 지원서가 들어오면 DB 안에서 전화번호를 비교해 그 강사 프로필과 연결하고,
--    이름·국적을 프로필에서 채운다. 방문자가 보낸 instructor_id 는 믿지 않고 항상 덮어쓴다.
-- 3) 등록된 번호가 아니면 지원을 받지 않는다 (보안 규칙에서 instructor_id 가 비어 있으면 거부).
--
-- ⚠️ 이 SQL 을 실행한 다음에 코드(PR)를 합쳐야 한다. 새 지원 폼은 이름·국적을 보내지 않고 DB 가 채우기 때문.
-- ============================================================

-- 1) 강사 연락처 (관리자 전용)
create table if not exists public.instructor_contacts (
  instructor_id  uuid primary key references public.instructor_profiles (id) on delete cascade,
  phone          text not null unique check (phone ~ '^[0-9]{9,11}$'), -- 숫자만 저장
  updated_at     timestamptz not null default now()
);

alter table public.instructor_contacts enable row level security;
revoke all on public.instructor_contacts from anon;
grant select, insert, update, delete on public.instructor_contacts to authenticated;

drop policy if exists "관리자: 강사 연락처 전체 관리" on public.instructor_contacts;
create policy "관리자: 강사 연락처 전체 관리" on public.instructor_contacts
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 2) 지원서가 들어올 때 전화번호로 강사 찾기 (보관함에 넣은 강사는 제외)
create or replace function public.link_application_instructor()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  found record;
begin
  select p.id, p.nickname, p.nationality into found
  from public.instructor_contacts c
  join public.instructor_profiles p on p.id = c.instructor_id
  where c.phone = new.applicant_phone
    and p.archived_at is null
  limit 1;

  new.instructor_id := found.id;  -- 못 찾으면 null → 아래 보안 규칙에서 거부
  if found.id is not null then
    new.applicant_name := found.nickname;
    new.nationality := found.nationality;
  end if;
  return new;
end;
$$;
revoke execute on function public.link_application_instructor() from public, anon, authenticated;

drop trigger if exists applications_link_instructor on public.applications;
create trigger applications_link_instructor
  before insert on public.applications
  for each row execute function public.link_application_instructor();

-- 3) 방문자 지원 규칙: 등록된 강사 번호로만 (instructor_id 는 위 함수만 채운다)
drop policy if exists "방문자: 지원 등록" on public.applications;
create policy "방문자: 지원 등록" on public.applications
  for insert to anon, authenticated
  with check (
    status = 'received'
    and admin_memo is null
    and instructor_id is not null
    and exists (
      select 1 from public.job_posts p
      where p.id = job_post_id
        and p.is_public
        and not p.is_closed
        and (p.deadline is null or p.deadline >= (now() at time zone 'Asia/Seoul')::date)
    )
  );
