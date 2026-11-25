-- ============================================================
-- 강사: 일정에 따라 전국 가능 (Supabase SQL Editor 에서 한 번 실행. 여러 번 실행해도 괜찮다)
-- (schema.sql 의 '11. 전국 가능' 과 같은 칸)
-- ============================================================
alter table public.instructor_profiles
  add column if not exists nationwide boolean not null default false;

-- 2026-11-25 에 한꺼번에 등록한 1차 강사 26명은 모두 '일정에 따라 전국 가능'
update public.instructor_profiles
set nationwide = true
where created_at = '2026-11-25 10:45:25.885056+00'
returning nickname;
