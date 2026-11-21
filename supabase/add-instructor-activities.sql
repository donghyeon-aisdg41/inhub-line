-- ============================================================
-- 강사 활동 사진·후기 (instructor_activities) 추가
-- Supabase SQL Editor 에 통째로 붙여넣고 Run. 여러 번 실행해도 괜찮다.
-- 같은 내용이 schema.sql 의 '8. instructor_activities' 에도 들어 있다.
--
-- 사진 파일은 기존 instructor-photos 버킷의 activities/ 폴더에 올린다 (버킷 정책은 그대로 사용).
-- ============================================================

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
