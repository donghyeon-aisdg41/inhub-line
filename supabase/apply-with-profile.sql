-- ============================================================
-- 일자리 지원 폼: 이름을 강사 프로필에서 고르면 그 프로필을 지원서에 바로 연결
-- (schema.sql 6-4 와 같은 내용. 이미 만든 DB에는 이 파일만 Supabase → SQL Editor 에서 한 번 실행)
--
-- 바뀌는 점: 방문자가 지원할 때 instructor_id 를 넣을 수 있다. 단, '공개된' 강사 프로필만.
-- 실행하기 전에도 사이트는 정상 동작한다 (연결 없이 저장되고, 관리자가 나중에 직접 연결).
-- ============================================================

-- 6-4. applications: 방문자는 공개·마감 전 공고에 '접수' 상태로 등록만
--      지원 폼에서 이름을 강사 프로필 목록에서 고르면, 그 프로필(공개된 것만)을 연결해서 등록할 수 있다
drop policy if exists "방문자: 지원 등록" on public.applications;
create policy "방문자: 지원 등록" on public.applications
  for insert to anon, authenticated
  with check (
    status = 'received'
    and admin_memo is null
    and (
      instructor_id is null
      or exists (select 1 from public.instructor_profiles i where i.id = instructor_id and i.is_public)
    )
    and exists (
      select 1 from public.job_posts p
      where p.id = job_post_id
        and p.is_public
        and not p.is_closed
        and (p.deadline is null or p.deadline >= (now() at time zone 'Asia/Seoul')::date)
    )
  );
