-- ============================================================
-- InHub DB 스키마 (Supabase SQL Editor 에 통째로 붙여넣고 Run)
--
-- 테이블: instructor_profiles, job_posts, lecture_requests, applications, instructor_activities
-- 스토리지: instructor-photos (강사 사진, 공개 읽기)
--
-- 권한 요약 (Row Level Security)
--   일반 방문자: 공개된 강사 프로필·공고 읽기, 강의 요청·지원 '등록'만 가능
--   관리자     : 모든 테이블 읽기·수정·삭제
--   관리자 = Supabase Auth 사용자 중 app_metadata.role 이 'admin' 인 계정
--            (맨 아래 '관리자 지정' 참고)
--
-- 선택형 값(분야, 국가, 대상 등)은 src/lib/constants/options.ts 의 value 를 저장한다.
-- 여러 번 실행해도 되도록 작성했다 (create ... if not exists / drop policy if exists).
-- ============================================================


-- ------------------------------------------------------------
-- 0. 공통: 상태값 타입, 관리자 확인 함수, updated_at 자동 갱신
-- ------------------------------------------------------------

-- 요청·지원 상태: 접수 → 연락 완료 → 매칭 완료 / 반려
do $$ begin
  create type public.submission_status as enum ('received', 'contacted', 'matched', 'rejected');
exception when duplicate_object then null; end $$;

-- 로그인한 사용자가 관리자인지. app_metadata 는 사용자가 스스로 바꿀 수 없다.
create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- ------------------------------------------------------------
-- 1. instructor_profiles: 강사 프로필 (관리자가 작성)
-- ------------------------------------------------------------
create table if not exists public.instructor_profiles (
  id            uuid primary key default gen_random_uuid(),
  nickname      text not null check (char_length(nickname) between 1 and 50),
  intro         text check (char_length(intro) <= 200),          -- 한 줄 소개
  keywords      text[] not null default '{}',                    -- 키워드 태그
  nationality   text not null,                                   -- COUNTRIES
  fields        text[] not null default '{}',                    -- FIELDS (수업 분야)
  class_formats text[] not null default '{}',                    -- CLASS_FORMATS (수업 방식)
  targets       text[] not null default '{}',                    -- TARGETS (대상)
  regions       text[] not null default '{}',                    -- REGIONS (수업 가능 지역)
  career        text,                                            -- 활동 경력
  certificates  text,                                            -- 자격증
  photo_path    text,                                            -- instructor-photos 버킷 안의 파일 경로
  is_public     boolean not null default false,                  -- 공개 여부 (false면 방문자에게 안 보임)
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists instructor_profiles_public_idx
  on public.instructor_profiles (is_public, nationality);

drop trigger if exists instructor_profiles_updated_at on public.instructor_profiles;
create trigger instructor_profiles_updated_at
  before update on public.instructor_profiles
  for each row execute function public.set_updated_at();


-- ------------------------------------------------------------
-- 2. job_posts: 일자리 공고 (관리자가 작성)
-- ------------------------------------------------------------
create table if not exists public.job_posts (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (char_length(title) between 1 and 100),
  fields        text[] not null default '{}',                    -- FIELDS
  country       text,                                            -- COUNTRIES (비우면 국가 무관)
  targets       text[] not null default '{}',                    -- TARGETS
  event_date    date,                                            -- 수업 날짜 (미정이면 비움)
  event_time    text,                                            -- 예: '14:00~15:30'
  region        text,                                            -- REGIONS
  place         text,                                            -- 장소·주소
  pay           text,                                            -- 보수 (예: '회당 15만 원')
  deadline      date,                                            -- 마감일
  headcount     integer check (headcount is null or headcount > 0), -- 모집 인원
  description   text,                                            -- 상세 설명
  is_public     boolean not null default true,                   -- 게시판 노출 여부
  is_closed     boolean not null default false,                  -- 마감 처리
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists job_posts_board_idx
  on public.job_posts (is_public, created_at desc);

drop trigger if exists job_posts_updated_at on public.job_posts;
create trigger job_posts_updated_at
  before update on public.job_posts
  for each row execute function public.set_updated_at();


-- ------------------------------------------------------------
-- 3. lecture_requests: 강의 요청 (수요자가 비회원으로 등록)
-- ------------------------------------------------------------
create table if not exists public.lecture_requests (
  id                      uuid primary key default gen_random_uuid(),

  -- 맞춤형 질문 8개
  fields                  text[] not null default '{}',          -- Q1 FIELDS (복수)
  country                 text,                                  -- Q2 COUNTRIES
  targets                 text[] not null default '{}',          -- Q3 TARGETS (복수)
  headcount_range         text,                                  -- Q4 HEADCOUNT_RANGES
  region                  text,                                  -- Q5 REGIONS
  address                 text,                                  -- Q5 주소
  preferred_date          date,                                  -- Q6 날짜
  preferred_time          text,                                  -- Q6 시간
  schedule_flexible       boolean not null default false,        -- Q6 '아직 미정/협의 가능'
  class_format            text,                                  -- Q7 CLASS_FORMATS
  budget_range            text,                                  -- Q8 BUDGET_RANGES
  includes_material_cost  boolean not null default false,        -- Q8 재료비 포함 여부

  -- 선택한 강사 (강사 프로필이 지워져도 요청은 남김)
  instructor_id           uuid references public.instructor_profiles (id) on delete set null,

  -- 기관 정보
  org_name                text not null check (char_length(org_name) between 1 and 100),
  contact_name            text not null check (char_length(contact_name) between 1 and 50),
  contact_phone           text not null check (contact_phone ~ '^[0-9]{9,11}$'), -- 숫자만 저장 (하이픈 제거)
  contact_email           text check (contact_email is null or char_length(contact_email) <= 200),
  message                 text check (message is null or char_length(message) <= 2000), -- 추가 요청사항

  -- 개인정보 수집 동의 (필수)
  privacy_agreed          boolean not null check (privacy_agreed),

  -- 관리자 처리
  status                  public.submission_status not null default 'received',
  admin_memo              text,

  created_at              timestamptz not null default now(),    -- 요청일
  updated_at              timestamptz not null default now()
);

create index if not exists lecture_requests_status_idx
  on public.lecture_requests (status, created_at desc);
create index if not exists lecture_requests_phone_idx
  on public.lecture_requests (contact_phone, created_at desc);

drop trigger if exists lecture_requests_updated_at on public.lecture_requests;
create trigger lecture_requests_updated_at
  before update on public.lecture_requests
  for each row execute function public.set_updated_at();


-- ------------------------------------------------------------
-- 4. applications: 일자리 지원 (강사가 비회원으로 등록)
-- ------------------------------------------------------------
create table if not exists public.applications (
  id               uuid primary key default gen_random_uuid(),
  job_post_id      uuid not null references public.job_posts (id) on delete cascade,

  applicant_name   text not null check (char_length(applicant_name) between 1 and 50),
  applicant_phone  text not null check (applicant_phone ~ '^[0-9]{9,11}$'), -- 숫자만 저장
  nationality      text,                                         -- COUNTRIES
  message          text check (message is null or char_length(message) <= 500), -- 한 줄 지원 메시지

  privacy_agreed   boolean not null check (privacy_agreed),

  -- 관리자가 연결한 강사 프로필 (선택)
  instructor_id    uuid references public.instructor_profiles (id) on delete set null,

  status           public.submission_status not null default 'received',
  admin_memo       text,

  created_at       timestamptz not null default now(),           -- 지원일
  updated_at       timestamptz not null default now(),

  -- 같은 연락처로 같은 공고에 중복 지원 금지
  constraint applications_unique_per_post unique (job_post_id, applicant_phone)
);

create index if not exists applications_status_idx
  on public.applications (status, created_at desc);
create index if not exists applications_phone_idx
  on public.applications (applicant_phone, created_at desc);

drop trigger if exists applications_updated_at on public.applications;
create trigger applications_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();


-- ------------------------------------------------------------
-- 5. 스팸 방지: 같은 연락처로 10분 안에 다시 제출하면 거부
--    (src/lib/constants/options.ts 의 SPAM_SETTINGS.cooldownMinutes 와 맞출 것)
--    방문자는 요청·지원 목록을 읽을 수 없으므로 security definer 로 확인한다.
-- ------------------------------------------------------------
create or replace function public.check_request_cooldown()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.is_admin() then
    return new;
  end if;
  if exists (
    select 1 from public.lecture_requests
    where contact_phone = new.contact_phone
      and created_at > now() - interval '10 minutes'
  ) then
    raise exception 'TOO_MANY_SUBMISSIONS' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists lecture_requests_cooldown on public.lecture_requests;
create trigger lecture_requests_cooldown
  before insert on public.lecture_requests
  for each row execute function public.check_request_cooldown();

create or replace function public.check_application_cooldown()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.is_admin() then
    return new;
  end if;
  if exists (
    select 1 from public.applications
    where applicant_phone = new.applicant_phone
      and created_at > now() - interval '10 minutes'
  ) then
    raise exception 'TOO_MANY_SUBMISSIONS' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists applications_cooldown on public.applications;
create trigger applications_cooldown
  before insert on public.applications
  for each row execute function public.check_application_cooldown();

-- 트리거 함수는 직접 호출할 필요가 없으므로 실행 권한을 닫는다.
revoke execute on function public.check_request_cooldown() from public, anon, authenticated;
revoke execute on function public.check_application_cooldown() from public, anon, authenticated;


-- ------------------------------------------------------------
-- 6. Row Level Security
-- ------------------------------------------------------------
alter table public.instructor_profiles enable row level security;
alter table public.job_posts           enable row level security;
alter table public.lecture_requests    enable row level security;
alter table public.applications        enable row level security;

-- 테이블 접근 권한 (실제 허용 범위는 아래 정책이 정한다)
-- Supabase는 기본으로 방문자(anon)에게 모든 권한을 주므로, 먼저 회수하고 필요한 것만 다시 준다.
revoke all on public.instructor_profiles, public.job_posts, public.lecture_requests, public.applications
  from anon;
grant select on public.instructor_profiles, public.job_posts to anon, authenticated;
grant insert on public.lecture_requests, public.applications to anon, authenticated;
grant select, insert, update, delete
  on public.instructor_profiles, public.job_posts, public.lecture_requests, public.applications
  to authenticated;

-- 6-1. instructor_profiles
drop policy if exists "방문자: 공개 프로필 읽기" on public.instructor_profiles;
create policy "방문자: 공개 프로필 읽기" on public.instructor_profiles
  for select to anon, authenticated
  using (is_public);

drop policy if exists "관리자: 프로필 전체 관리" on public.instructor_profiles;
create policy "관리자: 프로필 전체 관리" on public.instructor_profiles
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 6-2. job_posts (마감된 공고도 게시판에 '마감'으로 보이게 읽기는 허용)
drop policy if exists "방문자: 공개 공고 읽기" on public.job_posts;
create policy "방문자: 공개 공고 읽기" on public.job_posts
  for select to anon, authenticated
  using (is_public);

drop policy if exists "관리자: 공고 전체 관리" on public.job_posts;
create policy "관리자: 공고 전체 관리" on public.job_posts
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 6-3. lecture_requests: 방문자는 '접수' 상태로 등록만 (읽기·수정 불가)
drop policy if exists "방문자: 강의 요청 등록" on public.lecture_requests;
create policy "방문자: 강의 요청 등록" on public.lecture_requests
  for insert to anon, authenticated
  with check (
    status = 'received'
    and admin_memo is null
  );

drop policy if exists "관리자: 강의 요청 전체 관리" on public.lecture_requests;
create policy "관리자: 강의 요청 전체 관리" on public.lecture_requests
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 6-4. applications: 방문자는 공개·마감 전 공고에 '접수' 상태로 등록만
--      등록된 강사 전화번호로만 지원할 수 있다 (instructor_id 는 12번의 트리거가 전화번호로 찾아 채운다)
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

drop policy if exists "관리자: 지원 전체 관리" on public.applications;
create policy "관리자: 지원 전체 관리" on public.applications
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());


-- ------------------------------------------------------------
-- 7. Storage: 강사 사진 버킷 (누구나 보기, 관리자만 올리기·지우기)
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('instructor-photos', 'instructor-photos', true, 5242880,  -- 5MB
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "관리자: 강사 사진 올리기" on storage.objects;
create policy "관리자: 강사 사진 올리기" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'instructor-photos' and public.is_admin());

drop policy if exists "관리자: 강사 사진 수정" on storage.objects;
create policy "관리자: 강사 사진 수정" on storage.objects
  for update to authenticated
  using (bucket_id = 'instructor-photos' and public.is_admin())
  with check (bucket_id = 'instructor-photos' and public.is_admin());

drop policy if exists "관리자: 강사 사진 삭제" on storage.objects;
create policy "관리자: 강사 사진 삭제" on storage.objects
  for delete to authenticated
  using (bucket_id = 'instructor-photos' and public.is_admin());

-- 공개 버킷이라 사진 보기는 정책 없이 공개 URL로 된다.
-- 관리자 화면에서 목록 조회(list)가 필요하면 아래 정책도 쓴다.
drop policy if exists "관리자: 강사 사진 목록" on storage.objects;
create policy "관리자: 강사 사진 목록" on storage.objects
  for select to authenticated
  using (bucket_id = 'instructor-photos' and public.is_admin());


-- ------------------------------------------------------------
-- 8. instructor_activities: 강사 활동 사진·기관 후기 (관리자가 작성)
--    사진은 instructor-photos 버킷의 activities/ 폴더 (7번 정책 그대로 사용)
-- ------------------------------------------------------------
create table if not exists public.instructor_activities (
  id             uuid primary key default gen_random_uuid(),
  instructor_id  uuid not null references public.instructor_profiles(id) on delete cascade,
  title          text not null check (char_length(title) between 1 and 80),   -- 예) 베트남 문화체험 수업
  place          text check (char_length(place) <= 80),                       -- 예) OO초등학교
  region         text,                                                        -- REGIONS
  activity_date  date,
  photo_paths    text[] not null default '{}'
                 check (cardinality(photo_paths) between 1 and 6),            -- 사진 1~6장
  review         text check (char_length(review) <= 300),                     -- 기관 후기 한마디 (선택)
  review_by      text check (char_length(review_by) <= 50),                   -- 후기 남긴 곳 예) OO도서관 담당자
  is_public      boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists instructor_activities_instructor_idx
  on public.instructor_activities (instructor_id, activity_date desc nulls last);
create index if not exists instructor_activities_public_idx
  on public.instructor_activities (is_public, activity_date desc nulls last);

drop trigger if exists instructor_activities_updated_at on public.instructor_activities;
create trigger instructor_activities_updated_at
  before update on public.instructor_activities
  for each row execute function public.set_updated_at();

alter table public.instructor_activities enable row level security;

revoke all on public.instructor_activities from anon;
grant select on public.instructor_activities to anon, authenticated;
grant select, insert, update, delete on public.instructor_activities to authenticated;

-- 방문자: 공개된 활동 중, 강사 프로필도 공개된 것만 읽기
drop policy if exists "방문자: 공개 활동 읽기" on public.instructor_activities;
create policy "방문자: 공개 활동 읽기" on public.instructor_activities
  for select to anon, authenticated
  using (
    is_public
    and exists (
      select 1 from public.instructor_profiles p
      where p.id = instructor_id and p.is_public
    )
  );

drop policy if exists "관리자: 활동 전체 관리" on public.instructor_activities;
create policy "관리자: 활동 전체 관리" on public.instructor_activities
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());


-- ------------------------------------------------------------
-- 10. 관리자 화면 개선 (매칭 강사 · 요청-공고 연결 · 메모 기록 · 강사 보관함)
--     이미 만든 DB에는 supabase/admin-improve.sql 만 실행하면 된다.
-- ------------------------------------------------------------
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


-- ------------------------------------------------------------
-- 11. 전국 가능: 수업 가능 지역이 아니어도 일정에 따라 갈 수 있는 강사
--     이미 만든 DB에는 supabase/add-nationwide.sql 만 실행하면 된다.
-- ------------------------------------------------------------
alter table public.instructor_profiles
  add column if not exists nationwide boolean not null default false;


-- ------------------------------------------------------------
-- 12. 일자리 지원: 전화번호로 등록된 강사 확인 (로그인 대신)
--     강사 전화번호는 관리자 전용 표에 두고, 지원서가 들어오면 DB 안에서 비교해 연결한다.
--     이미 만든 DB에는 supabase/instructor-phone.sql 만 실행하면 된다.
-- ------------------------------------------------------------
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


-- ============================================================
-- 관리자 지정 (스키마 실행 후, 관리자 계정을 만든 다음 '따로' 실행)
-- 이메일을 실제 관리자 이메일로 바꿔서 실행. 실행 후 그 계정은 다시 로그인해야 적용된다.
-- ============================================================
-- update auth.users
--   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
--   where email = 'admin@example.com';
