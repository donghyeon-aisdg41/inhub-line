-- ============================================================
-- 자동 번역 칸 (translations) 추가
-- Supabase SQL Editor 에 통째로 붙여넣고 Run. 여러 번 실행해도 괜찮다.
-- 같은 내용이 schema.sql 의 '9. translations' 에도 들어 있다.
--
-- 관리자가 한국어로 쓴 글을 저장할 때, 사이트가 Google 번역으로 18개 언어 번역을 만들어 여기에 넣는다.
-- 모양: { "_src": { 원문 }, "en": { "intro": "...", "keywords": ["..."] }, "vi": { ... }, ... }
-- ============================================================

alter table public.instructor_profiles   add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.job_posts             add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.instructor_activities add column if not exists translations jsonb not null default '{}'::jsonb;
